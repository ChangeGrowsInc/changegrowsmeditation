-- Paid Member access requires verifiable unexpired Stripe periods, never NULL indefinite access.
-- Subscription reconciliation must roll back if a subscription belongs to a different active account.
CREATE OR REPLACE FUNCTION public.wellness_apply_verified_subscription(p_event_id text, p_event_type text, p_user_id uuid, p_subscription_id text, p_customer_id text, p_status text, p_interval text, p_period_end timestamp with time zone)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 get diagnostics n = row_count;
 if n<>1 then raise exception 'Conflicting subscription ownership requires manual review' using errcode='23505'; end if;
 return true;
end $function$;

CREATE OR REPLACE FUNCTION public.wellness_has_member_access()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select (select public.wellness_is_preview_user()) or exists(
  select 1 from public.wellness_memberships m
  where m.user_id = (select auth.uid()) and m.status in ('active','trialing')
  and m.current_period_end > now()
 )
$function$;

CREATE OR REPLACE FUNCTION public.wellness_member_state()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid := (select auth.uid()); p boolean := false; member record; paid boolean := false;
begin
 if me is null then raise exception 'Sign in required' using errcode='28000'; end if;
 p := (select public.wellness_is_preview_user());
 select status, billing_interval, current_period_end
  into member from public.wellness_memberships where user_id=me;
 paid := coalesce(member.status in ('active','trialing') and
             member.current_period_end>now(),false);
 return jsonb_build_object('preview',p,'paid',paid,'member',p or paid,
  'status',coalesce(member.status,'free'),
  'billing_interval',member.billing_interval,'current_period_end',member.current_period_end);
end $function$;
