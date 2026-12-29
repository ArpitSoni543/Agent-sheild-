-- AgentShield encrypted event vault
-- Run this entire script in Supabase Dashboard > SQL Editor.
create table if not exists public.agentshield_vault (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  ciphertext text not null,
  iv text not null,
  salt text not null,
  encryption_version smallint not null default 1
);

create index if not exists agentshield_vault_user_created_idx
  on public.agentshield_vault (user_id, created_at desc);

alter table public.agentshield_vault enable row level security;

revoke all on table public.agentshield_vault from anon;
grant select, insert, delete on table public.agentshield_vault to authenticated;

drop policy if exists "Users can read their own encrypted events" on public.agentshield_vault;
create policy "Users can read their own encrypted events"
  on public.agentshield_vault for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own encrypted events" on public.agentshield_vault;
create policy "Users can insert their own encrypted events"
  on public.agentshield_vault for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own encrypted events" on public.agentshield_vault;
create policy "Users can delete their own encrypted events"
  on public.agentshield_vault for delete to authenticated
  using ((select auth.uid()) = user_id);
