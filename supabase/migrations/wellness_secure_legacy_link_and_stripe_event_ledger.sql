-- Private Wellness membership status and explicit historical-account recovery.
-- Never assign legacy records by email resemblance. Transfer requires proof of both identities and service-role approval.
create table if not exists public.wellness_legacy_owners (
 legacy_owner_id text primary key,
 original_email text not null,
 created_at timestamptz not null default now()
);
alter table public.wellness_legacy_owners enable row level security;
revoke all on public.wellness_legacy_owners from public, anon, authenticated;

create table if not exists public.wellness_legacy_link_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 original_email text not null,
 status text not null default 'pending' check (status in ('pending','verified','completed','rejected')),
 requested_at timestamptz not null default now(),
 reviewed_at timestamptz,
 completed_at timestamptz,
 unique (user_id, original_email)
);
create index if not exists wellness_legacy_link_status_idx on public.wellness_legacy_link_requests(status, requested_at);
alter table public.wellness_legacy_link_requests enable row level security;
revoke all on public.wellness_legacy_link_requests from public, anon, authenticated;
grant select on public.wellness_legacy_link_requests to authenticated;
create policy wellness_legacy_requests_owner_read on public.wellness_legacy_link_requests
 for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.wellness_request_legacy_link(p_original_email text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare me uuid := (select auth.uid()); cleaned text := lower(trim(p_original_email));
begin
 if me is null then raise exception 'Sign in required' using errcode='28000'; end if;
 if not (select public.wellness_is_preview_user()) then raise exception 'Preview access required' using errcode='42501'; end if;
 if not exists (select 1 from auth.users where id=me and email_confirmed_at is not null) then
  raise exception 'Please verify your ChangeGrows email first' using errcode='42501';
 end if;
 if cleaned is null or length(cleaned)>254 or cleaned !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
  raise exception 'Enter a valid original account email' using errcode='22023';
 end if;
 insert into public.wellness_legacy_link_requests (user_id, original_email)
 values (me, cleaned)
 on conflict (user_id, original_email) do nothing;
 return jsonb_build_object('status','pending','message','Recovery request recorded. No history will move until both accounts are verified.');
end $$;
revoke all on function public.wellness_request_legacy_link(text) from public, anon;
grant execute on function public.wellness_request_legacy_link(text) to authenticated;

create or replace function public.wellness_member_state()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare me uuid := (select auth.uid()); p boolean := false; member record; paid boolean := false;
begin
 if me is null then raise exception 'Sign in required' using errcode='28000'; end if;
 p := (select public.wellness_is_preview_user());
 select status, billing_interval, current_period_end
  into member from public.wellness_memberships where user_id=me;
 paid := coalesce(member.status in ('active','trialing') and
             (member.current_period_end is null or member.current_period_end>now()),false);
 return jsonb_build_object('preview',p,'paid',paid,'member',p or paid,
  'status',coalesce(member.status,'free'),
  'billing_interval',member.billing_interval,'current_period_end',member.current_period_end);
end $$;
revoke all on function public.wellness_member_state() from public, anon;
grant execute on function public.wellness_member_state() to authenticated;

create table if not exists public.wellness_stripe_events(
 event_id text primary key,
 event_type text not null,
 subscription_id text,
 user_id uuid references auth.users(id),
 created_at timestamptz not null default now()
);
alter table public.wellness_stripe_events enable row level security;
revoke all on public.wellness_stripe_events from public, anon, authenticated;
create unique index if not exists wellness_unique_stripe_subscription on public.wellness_memberships(stripe_subscription_id)
 where stripe_subscription_id is not null;

create or replace function public.wellness_apply_verified_subscription(
 p_event_id text, p_event_type text, p_user_id uuid,
 p_subscription_id text, p_customer_id text,
 p_status text, p_interval text, p_period_end timestamptz)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare n integer;
begin
 if (select auth.role()) <> 'service_role' then raise exception 'Not authorized' using errcode='42501'; end if;
 if p_event_id !~ '^evt_[[:alnum:]]+' or p_subscription_id !~ '^sub_[[:alnum:]]+' or
    p_customer_id !~ '^cus_[[:alnum:]]+' or p_interval not in ('month','year') or
    p_status not in ('active','trialing','past_due','unpaid','incomplete','incomplete_expired','canceled','paused') then
    raise exception 'Invalid subscription event' using errcode='22023';
 end if;
 insert into public.wellness_stripe_events(event_id,event_type,subscription_id,user_id)
  values(p_event_id,p_event_type,p_subscription_id,p_user_id)
  on conflict(event_id) do nothing;
 get diagnostics n = row_count;
 if n=0 then return false; end if;
 insert into public.wellness_memberships(user_id,stripe_customer_id,stripe_subscription_id,
                                        billing_interval,status,current_period_end,updated_at)
 values(p_user_id,p_customer_id,p_subscription_id,p_interval,p_status,p_period_end,now())
 on conflict (user_id) do update
 set stripe_customer_id=excluded.stripe_customer_id,
     stripe_subscription_id=excluded.stripe_subscription_id,
     billing_interval=excluded.billing_interval,
     status=excluded.status,
     current_period_end=excluded.current_period_end,
     updated_at=now()
 where public.wellness_memberships.stripe_subscription_id is null
    or public.wellness_memberships.stripe_subscription_id=excluded.stripe_subscription_id
    or public.wellness_memberships.status in ('canceled','incomplete_expired','unpaid');
 return true;
end $$;
revoke all on function public.wellness_apply_verified_subscription(text,text,uuid,text,text,text,text,timestamptz)
 from public, anon, authenticated;
grant execute on function public.wellness_apply_verified_subscription(text,text,uuid,text,text,text,text,timestamptz)
 to service_role;

create or replace function public.wellness_complete_legacy_link(p_request_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare linked public.wellness_legacy_link_requests%rowtype; owner text; n integer;
begin
 if (select auth.role()) <> 'service_role' then raise exception 'Not authorized' using errcode='42501'; end if;
 select * into linked from public.wellness_legacy_link_requests
  where id=p_request_id for update;
 if not found or linked.status<>'verified' then
  raise exception 'An administrator must verify the original email before restoring historical data' using errcode='42501';
 end if;
 select legacy_owner_id into owner from public.wellness_legacy_owners
  where original_email=linked.original_email;
 if owner is null then raise exception 'No verified historical owner' using errcode='22023'; end if;
 if exists(select 1 from public.wellness_legacy_user_imports
    where legacy_owner_id=owner and migrated_user_id is not null and migrated_user_id<>linked.user_id)
 then raise exception 'Original history already belongs to another account' using errcode='23505'; end if;

 insert into public.wellness_practice_sessions(legacy_id,user_id,kind,duration_minutes,completed_at)
 select i.legacy_id,linked.user_id,i.payload->>'practice_type',
        (i.payload->>'duration_minutes')::integer,
        ((i.payload->>'date')::date::timestamp + interval '12 hours') at time zone 'UTC'
 from public.wellness_legacy_user_imports i
 where i.legacy_owner_id=owner and i.entity_type='PracticeSession'
 on conflict(legacy_id) do nothing;

 insert into public.wellness_checkins(legacy_id,user_id,entry_date,prompt_legacy_id,prompt_title,description,mood,energy)
 select i.legacy_id,linked.user_id,(i.payload->>'date')::date,
        i.payload->>'prompt_id',i.payload->>'prompt_title',i.payload->>'description',
        i.payload->>'mood',i.payload->>'energy'
 from public.wellness_legacy_user_imports i
 where i.legacy_owner_id=owner and i.entity_type='PracticeCheckIn'
 on conflict(legacy_id) do nothing;

 insert into public.wellness_routines(user_id,title)
 select linked.user_id,
        case when i.payload->>'morning_enabled'='true' then 'Morning wellness' else 'Evening wellness' end
 from public.wellness_legacy_user_imports i
 where i.legacy_owner_id=owner and i.entity_type='BohoWellnessRoutine'
 and not exists(select 1 from public.wellness_routines r
     where r.user_id=linked.user_id and r.title in ('Morning wellness','Evening wellness'));
 update public.wellness_legacy_user_imports set migrated_user_id=linked.user_id
 where legacy_owner_id=owner and (migrated_user_id is null or migrated_user_id=linked.user_id);
 get diagnostics n = row_count;
 update public.wellness_legacy_link_requests
 set status='completed',completed_at=now() where id=p_request_id;
 return jsonb_build_object('status','completed','records_recovered',n);
end $$;
revoke all on function public.wellness_complete_legacy_link(uuid) from public,anon,authenticated;
grant execute on function public.wellness_complete_legacy_link(uuid) to service_role;
