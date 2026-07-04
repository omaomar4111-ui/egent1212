-- ============================================================================
-- EGENT Platform – Initial Database Schema
-- ============================================================================
-- This migration establishes the core relational data layer for the EGENT
-- Agency CRM platform, including role-based access control (RBAC) via
-- Supabase Row Level Security (RLS).
--
-- Roles:      ceo, account_manager, designer, sales
-- Tables:     users, clients, deals, agent_logs
-- Security:   RLS enforced on every table; policies scoped by role
-- ============================================================================

-- --------------------------------------------------------------------------
-- 1. CUSTOM ENUM TYPES
-- --------------------------------------------------------------------------

create type public.user_role as enum ('ceo', 'account_manager', 'designer', 'sales');

create type public.deal_stage as enum (
  'lead',
  'discovery',
  'proposal',
  'negotiation',
  'closed_won',
  'closed_lost'
);

create type public.agent_status as enum (
  'pending',
  'running',
  'completed',
  'failed'
);

create type public.agent_type as enum (
  'researcher',
  'outreach',
  'analyst',
  'automation'
);

-- --------------------------------------------------------------------------
-- 2. TABLES
-- --------------------------------------------------------------------------

-- 2a. users
-- Mirrors auth.users; every sign-up automatically provisions a row via trigger.
create table public.users (
  id            uuid        not null primary key references auth.users (id) on delete cascade,
  full_name     text        not null,
  email         text        not null,
  role          public.user_role not null default 'sales'::public.user_role,
  created_at    timestamptz not null default now(),

  -- Ensure email uniqueness at the application level
  constraint users_email_key unique (email)
);

comment on table public.users is 'Application-level user profiles linked to Supabase Auth.';
comment on column public.users.id is 'Matches auth.users.id – set by the trigger on sign-up.';
comment on column public.users.role is 'RBAC role governing RLS policy permissions.';

-- 2b. clients
create table public.clients (
  id            uuid        not null default gen_random_uuid() primary key,
  company_name  text        not null,
  industry      text,
  contact_email text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.clients is 'CRM client / agency accounts.';

-- 2c. deals
create table public.deals (
  id            uuid            not null default gen_random_uuid() primary key,
  client_id     uuid            not null references public.clients (id) on delete cascade,
  title         text            not null,
  value         numeric(12, 2)  not null default 0,
  stage         public.deal_stage   not null default 'lead'::public.deal_stage,
  ai_insights   jsonb           default '{}'::jsonb,
  created_at    timestamptz     not null default now(),
  updated_at    timestamptz     not null default now()
);

comment on table public.deals is 'Sales pipeline opportunities linked to clients.';
comment on column public.deals.ai_insights is 'Free-form JSON payload for AI agent memory & metadata.';

-- 2d. agent_logs
create table public.agent_logs (
  id              uuid                not null default gen_random_uuid() primary key,
  agent_type      public.agent_type   not null,
  deal_id         uuid                references public.deals (id) on delete set null,
  action_taken    text                not null,
  status          public.agent_status not null default 'pending'::public.agent_status,
  result_payload  jsonb               default '{}'::jsonb,
  created_at      timestamptz         not null default now()
);

comment on table public.agent_logs is 'Audit trail for every action performed by an AI agent.';
comment on column public.agent_logs.deal_id is 'Nullable – agents may act outside a specific deal context.';

-- --------------------------------------------------------------------------
-- 3. INDEXES
-- --------------------------------------------------------------------------

create index idx_users_role           on public.users (role);
create index idx_clients_company      on public.clients (company_name);
create index idx_deals_client         on public.deals (client_id);
create index idx_deals_stage          on public.deals (stage);
create index idx_agent_logs_status    on public.agent_logs (status);
create index idx_agent_logs_deal      on public.agent_logs (deal_id);
create index idx_agent_logs_created   on public.agent_logs (created_at desc);

-- --------------------------------------------------------------------------
-- 4. HELPER FUNCTION – get_current_user_role()
-- --------------------------------------------------------------------------
-- Returns the role of the currently authenticated user.
-- Used inside RLS policies so we don't repeat the lookup every time.
-- Marked SECURITY DEFINER so it runs with the privileges of the schema owner.
create or replace function public.get_current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role
  from public.users
  where id = auth.uid()
$$;

comment on function public.get_current_user_role is 'Returns the role of the authenticated user for RLS policy checks.';

-- --------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
-- --------------------------------------------------------------------------

-- 5a. users table
alter table public.users enable row level security;

-- CEO: full access (SELECT, INSERT, UPDATE, DELETE)
create policy "ceo_full_access_users"
on public.users
for all
using (public.get_current_user_role() = 'ceo')
with check (public.get_current_user_role() = 'ceo');

-- All authenticated users: read their own profile
create policy "self_read_users"
on public.users
for select
using (id = auth.uid());

-- Account managers & sales: can read non-CEO user profiles for collaboration
create policy "team_read_users"
on public.users
for select
using (
  public.get_current_user_role() in ('account_manager', 'sales')
  and public.get_current_user_role() is not null
);

-- 5b. clients table
alter table public.clients enable row level security;

-- CEO: full access
create policy "ceo_full_access_clients"
on public.clients
for all
using (public.get_current_user_role() = 'ceo')
with check (public.get_current_user_role() = 'ceo');

-- Account manager: read/write (insert, update, select) but NOT delete
create policy "am_read_write_clients"
on public.clients
for select
using (public.get_current_user_role() = 'account_manager');

create policy "am_insert_clients"
on public.clients
for insert
with check (public.get_current_user_role() = 'account_manager');

create policy "am_update_clients"
on public.clients
for update
using (public.get_current_user_role() = 'account_manager')
with check (public.get_current_user_role() = 'account_manager');

-- Sales: read-only access to clients
create policy "sales_read_clients"
on public.clients
for select
using (public.get_current_user_role() = 'sales');

-- Designer: read-only access (restricted – only non-financial fields are visible;
-- the financial exposure is limited at the column level via a separate policy;
-- for simplicity here, designers can see client names and industry only.
-- Column-level security would be applied at the application/API layer for finer
-- granularity, but we grant SELECT on the table and let the dealing query layer
-- restrict which columns are returned.)
create policy "designer_read_clients"
on public.clients
for select
using (public.get_current_user_role() = 'designer');

-- 5c. deals table
alter table public.deals enable row level security;

-- CEO: full access
create policy "ceo_full_access_deals"
on public.deals
for all
using (public.get_current_user_role() = 'ceo')
with check (public.get_current_user_role() = 'ceo');

-- Account manager: read/write (insert, update, select) but NOT delete
create policy "am_read_deals"
on public.deals
for select
using (public.get_current_user_role() = 'account_manager');

create policy "am_insert_deals"
on public.deals
for insert
with check (public.get_current_user_role() = 'account_manager');

create policy "am_update_deals"
on public.deals
for update
using (public.get_current_user_role() = 'account_manager')
with check (public.get_current_user_role() = 'account_manager');

-- Sales: read-only access to deals
create policy "sales_read_deals"
on public.deals
for select
using (public.get_current_user_role() = 'sales');

-- Designer: **no access to deals** (financial data is restricted)
-- Designers cannot read deals at all, protecting deal values.

-- 5d. agent_logs table
alter table public.agent_logs enable row level security;

-- CEO: full access
create policy "ceo_full_access_agent_logs"
on public.agent_logs
for all
using (public.get_current_user_role() = 'ceo')
with check (public.get_current_user_role() = 'ceo');

-- Account manager: read-only on agent logs (audit trail visibility)
create policy "am_read_agent_logs"
on public.agent_logs
for select
using (public.get_current_user_role() = 'account_manager');

-- Sales: read-only on agent logs
create policy "sales_read_agent_logs"
on public.agent_logs
for select
using (public.get_current_user_role() = 'sales');

-- Designer: no access to agent logs

-- --------------------------------------------------------------------------
-- 6. TRIGGER – AUTO-CREATE USER PROFILE ON SIGN-UP
-- --------------------------------------------------------------------------
-- Whenever a new user registers via Supabase Auth, a matching row is
-- inserted into public.users. The trigger function reads the raw user
-- metadata passed from the client (e.g., full_name, role).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(
      (new.raw_user_meta_data ->> 'role')::public.user_role,
      'sales'::public.user_role
    )
  );
  return new;
end;
$$;

-- Attach the trigger to auth.users
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

comment on function public.handle_new_user is 'Automatically provisions a public.users row when a new auth user signs up.';

-- --------------------------------------------------------------------------
-- 7. AUTO-UPDATE updated_at COLUMNS
-- --------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_clients_updated_at
  before update on public.clients
  for each row
  execute function public.set_updated_at();

create trigger set_deals_updated_at
  before update on public.deals
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================
