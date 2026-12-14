-- ChangeGrows Wellness private staging / independent app schema.
-- Namespaced to avoid changing existing ChangeGrows products.
-- Member-only content and billing remain SERVER-ONLY until checkout verification.
create table if not exists public.wellness_prompts (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  title text not null,
  prompt text not null,
  focus text,
  minutes smallint not null default 2 check (minutes between 1 and 60),
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.wellness_quotes (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  body text not null,
  author text,
  topic text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.wellness_readings (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  title text not null,
  author text,
  topic text,
  body text not null,
  editorial_reflection text,
  practice text,
  prompts text,
  tier text not null default 'free' check (tier in ('free','member')),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.wellness_practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('meditation','breathwork','guided','other')),
  duration_minutes integer not null check (duration_minutes >= 0 and duration_minutes <= 10080),
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists wellness_practices_user_completed_idx on public.wellness_practice_sessions (user_id, completed_at desc);
create table if not exists public.wellness_saved_content (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content_kind text not null check (content_kind in ('quote','reading')),
  legacy_or_content_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, content_kind, legacy_or_content_id)
);
create index if not exists wellness_saved_user_idx on public.wellness_saved_content (user_id);
create table if not exists public.wellness_journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  body text not null check (length(body) between 1 and 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wellness_journal_user_date_idx on public.wellness_journal_entries (user_id, entry_date desc);
create table if not exists public.wellness_memberships (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  billing_interval text check (billing_interval in ('month','year')),
  status text not null default 'inactive' check (status in ('inactive','trialing','active','past_due','unpaid','canceled','incomplete','paused')),
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists public.wellness_webhook_events (
  event_id text primary key,
  event_type text not null,
  processed_at timestamptz,
  received_at timestamptz not null default now(),
  processing_error text
);
alter table public.wellness_prompts enable row level security;
alter table public.wellness_quotes enable row level security;
alter table public.wellness_readings enable row level security;
alter table public.wellness_practice_sessions enable row level security;
alter table public.wellness_saved_content enable row level security;
alter table public.wellness_journal_entries enable row level security;
alter table public.wellness_memberships enable row level security;
alter table public.wellness_webhook_events enable row level security;

revoke all on public.wellness_prompts, public.wellness_quotes, public.wellness_readings,
  public.wellness_practice_sessions, public.wellness_saved_content, public.wellness_journal_entries,
  public.wellness_memberships, public.wellness_webhook_events from anon, authenticated;
grant select on public.wellness_prompts, public.wellness_quotes, public.wellness_readings to anon, authenticated;
grant select, insert on public.wellness_practice_sessions to authenticated;
grant select, insert, delete on public.wellness_saved_content to authenticated;
-- Journals, billing, webhook events and member-only readings are accessed via authenticated server routes only.
create policy wellness_prompts_public_read on public.wellness_prompts for select to anon, authenticated using (published);
create policy wellness_quotes_public_read on public.wellness_quotes for select to anon, authenticated using (published);
create policy wellness_readings_free_public_read on public.wellness_readings for select to anon, authenticated using (published and tier = 'free');
create policy wellness_practice_own_read on public.wellness_practice_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy wellness_practice_own_insert on public.wellness_practice_sessions for insert to authenticated with check ((select auth.uid()) = user_id and completed_at <= now() + interval '1 minute');
create policy wellness_saved_own_read on public.wellness_saved_content for select to authenticated using ((select auth.uid()) = user_id);
create policy wellness_saved_own_insert on public.wellness_saved_content for insert to authenticated with check ((select auth.uid()) = user_id);
create policy wellness_saved_own_delete on public.wellness_saved_content for delete to authenticated using ((select auth.uid()) = user_id);
create policy wellness_journal_own_read on public.wellness_journal_entries for select to authenticated using ((select auth.uid()) = user_id);
create policy wellness_journal_own_insert on public.wellness_journal_entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy wellness_journal_own_update on public.wellness_journal_entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy wellness_journal_own_delete on public.wellness_journal_entries for delete to authenticated using ((select auth.uid()) = user_id);
-- Do not add browser-facing policies or GRANTs for wellness_memberships or wellness_webhook_events.
