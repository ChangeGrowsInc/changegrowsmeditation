-- Run after wellness_staging_initial.sql. Migrations applied in private staging on 2026-12-14.
-- Founder preview permissions must be granted by an administrator, using a separately verified Auth UID.
-- Never hardcode personal emails or other user identifiers in this public repository.

create table public.wellness_preview_access (
 user_id uuid primary key references auth.users(id) on delete cascade,
 granted_at timestamptz not null default now()
);
alter table public.wellness_preview_access enable row level security;
revoke all on public.wellness_preview_access from anon, authenticated;

create function public.wellness_is_preview_user()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.wellness_preview_access p where p.user_id = (select auth.uid())) $$;
revoke all on function public.wellness_is_preview_user() from public, anon;
grant execute on function public.wellness_is_preview_user() to authenticated;

create function public.wellness_has_member_access()
returns boolean language sql stable security definer set search_path = ''
as $$ select (select public.wellness_is_preview_user()) or exists(
 select 1 from public.wellness_memberships m
 where m.user_id=(select auth.uid()) and m.status in ('active','trialing')
   and (m.current_period_end is null or m.current_period_end>now())) $$;
revoke all on function public.wellness_has_member_access() from public, anon;
grant execute on function public.wellness_has_member_access() to authenticated;

create policy wellness_quotes_member_read on public.wellness_quotes
 for select to authenticated using ((select public.wellness_has_member_access()));
create policy wellness_readings_member_read on public.wellness_readings
 for select to authenticated using (published and (select public.wellness_has_member_access()));

drop policy wellness_journal_own_read on public.wellness_journal_entries;
drop policy wellness_journal_own_insert on public.wellness_journal_entries;
drop policy wellness_journal_own_update on public.wellness_journal_entries;
drop policy wellness_journal_own_delete on public.wellness_journal_entries;

create policy wellness_journal_member_read on public.wellness_journal_entries
 for select to authenticated using((select auth.uid())=user_id and (select public.wellness_has_member_access()));
create policy wellness_journal_member_insert on public.wellness_journal_entries
 for insert to authenticated with check((select auth.uid())=user_id and (select public.wellness_has_member_access()));
create policy wellness_journal_member_update on public.wellness_journal_entries
 for update to authenticated using((select auth.uid())=user_id and (select public.wellness_has_member_access()))
 with check((select auth.uid())=user_id and (select public.wellness_has_member_access()));
create policy wellness_journal_member_delete on public.wellness_journal_entries
 for delete to authenticated using((select auth.uid())=user_id and (select public.wellness_has_member_access()));
grant select,insert,update,delete on public.wellness_journal_entries to authenticated;

alter table public.wellness_readings add column source_quote_legacy_id text;
create index wellness_readings_quote_legacy_idx on public.wellness_readings(source_quote_legacy_id);
-- Backfill source_quote_legacy_id using the original QuoteReading.quote_id mapping from Base44.
create table public.wellness_routines (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check(length(title) between 1 and 120),
 schedule_days integer[] not null default '{0,1,2,3,4,5,6}',
 completed_on date,
 created_at timestamptz not null default now()
);
create index wellness_routines_owner_idx on public.wellness_routines(user_id);
alter table public.wellness_routines enable row level security;
grant select,insert,update,delete on public.wellness_routines to authenticated;
create policy wellness_routines_member_select on public.wellness_routines for select to authenticated
 using((select auth.uid())=user_id and (select public.wellness_has_member_access()));
create policy wellness_routines_member_insert on public.wellness_routines for insert to authenticated
 with check((select auth.uid())=user_id and (select public.wellness_has_member_access()));
create policy wellness_routines_member_update on public.wellness_routines for update to authenticated
 using((select auth.uid())=user_id and (select public.wellness_has_member_access()))
 with check((select auth.uid())=user_id and (select public.wellness_has_member_access()));
create policy wellness_routines_member_delete on public.wellness_routines for delete to authenticated
 using((select auth.uid())=user_id and (select public.wellness_has_member_access()));
alter table public.wellness_practice_sessions add column legacy_id text unique;

create table public.wellness_checkins(
 id uuid primary key default gen_random_uuid(),
 legacy_id text unique,
 user_id uuid not null references auth.users(id) on delete cascade,
 entry_date date not null,
 prompt_legacy_id text,
 prompt_title text,
 description text,
 mood text,
 energy text,
 created_at timestamptz not null default now()
);
create index wellness_checkins_owner_day on public.wellness_checkins(user_id,entry_date desc);
alter table public.wellness_checkins enable row level security;
grant select,insert,update,delete on public.wellness_checkins to authenticated;
create policy wellness_checkins_read on public.wellness_checkins for select to authenticated using((select auth.uid())=user_id);
create policy wellness_checkins_insert on public.wellness_checkins for insert to authenticated with check((select auth.uid())=user_id);
create policy wellness_checkins_update on public.wellness_checkins for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy wellness_checkins_delete on public.wellness_checkins for delete to authenticated using((select auth.uid())=user_id);

create table public.wellness_articles (
 id uuid primary key default gen_random_uuid(),
 legacy_id text unique,
 title text not null,
 author text,
 topic text,
 summary text,
 body text not null,
 practice text,
 prompts text,
 source_title text,
 source_url text,
 rights text,
 tier text not null default 'free' check(tier in ('free','member')),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.wellness_articles enable row level security;
grant select on public.wellness_articles to anon,authenticated;
create policy wellness_articles_free_read on public.wellness_articles for select to anon,authenticated using(published and tier='free');
create policy wellness_articles_member_read on public.wellness_articles for select to authenticated using(published and (select public.wellness_has_member_access()));

-- Quarantine original user data until the Base44 account can be verified against the new Auth user.
create table public.wellness_legacy_user_imports(
 legacy_id text primary key,
 entity_type text not null check(entity_type in ('PracticeSession','PracticeCheckIn','BohoWellnessRoutine')),
 legacy_owner_id text not null,
 payload jsonb not null,
 migrated_user_id uuid references auth.users(id),
 archived_at timestamptz not null default now()
);
alter table public.wellness_legacy_user_imports enable row level security;
revoke all on public.wellness_legacy_user_imports from anon,authenticated;
