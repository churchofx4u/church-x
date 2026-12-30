-- Worship With Me — Cloud Sync (Supabase free tier)
-- 2-minute setup:
--   1. Open your free Supabase project → SQL Editor → New query
--   2. Paste this whole file and click Run
--   3. In the Worship With Me repo, set cloudSyncEnabled: true in config.js
--      (and bump / redeploy). Keep using the existing anon key — never a service_role key.
--
-- Stays well under the free-tier 500 MB database limit: one JSONB snapshot per church
-- sync code. No Supabase Auth seats required.

create table if not exists public.church_sync_snapshots (
  sync_id text primary key,
  passcode_hash text not null,
  snapshot jsonb not null,
  updated_at timestamptz not null default now(),
  constraint church_sync_snapshots_sync_id_len check (char_length(sync_id) between 4 and 24),
  constraint church_sync_snapshots_pass_len check (char_length(passcode_hash) = 64)
);

create index if not exists church_sync_snapshots_updated_at_idx
  on public.church_sync_snapshots (updated_at desc);

alter table public.church_sync_snapshots enable row level security;

-- No direct table access from the anon key — only the RPCs below.
drop policy if exists "deny all church_sync_snapshots" on public.church_sync_snapshots;
create policy "deny all church_sync_snapshots"
  on public.church_sync_snapshots
  for all
  using (false)
  with check (false);

create or replace function public.upsert_church_snapshot(
  p_sync_id text,
  p_passcode_hash text,
  p_snapshot jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  existing public.church_sync_snapshots%rowtype;
  normalized_id text := upper(trim(p_sync_id));
begin
  if normalized_id is null or char_length(normalized_id) < 4 then
    raise exception 'invalid sync_id';
  end if;
  if p_passcode_hash is null or char_length(p_passcode_hash) <> 64 then
    raise exception 'invalid passcode_hash';
  end if;
  if p_snapshot is null then
    raise exception 'snapshot required';
  end if;

  select * into existing
  from public.church_sync_snapshots
  where sync_id = normalized_id;

  if found then
    if existing.passcode_hash <> p_passcode_hash then
      raise exception 'passphrase mismatch';
    end if;
    update public.church_sync_snapshots
      set snapshot = p_snapshot,
          updated_at = now()
      where sync_id = normalized_id
      returning * into existing;
  else
    insert into public.church_sync_snapshots (sync_id, passcode_hash, snapshot, updated_at)
    values (normalized_id, p_passcode_hash, p_snapshot, now())
    returning * into existing;
  end if;

  return jsonb_build_object(
    'sync_id', existing.sync_id,
    'updated_at', existing.updated_at
  );
end;
$$;

create or replace function public.fetch_church_snapshot(
  p_sync_id text,
  p_passcode_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  existing public.church_sync_snapshots%rowtype;
  normalized_id text := upper(trim(p_sync_id));
begin
  if normalized_id is null or char_length(normalized_id) < 4 then
    raise exception 'invalid sync_id';
  end if;
  if p_passcode_hash is null or char_length(p_passcode_hash) <> 64 then
    raise exception 'invalid passcode_hash';
  end if;

  select * into existing
  from public.church_sync_snapshots
  where sync_id = normalized_id;

  if not found then
    return null;
  end if;
  if existing.passcode_hash <> p_passcode_hash then
    raise exception 'passphrase mismatch';
  end if;

  return jsonb_build_object(
    'sync_id', existing.sync_id,
    'updated_at', existing.updated_at,
    'snapshot', existing.snapshot
  );
end;
$$;

revoke all on table public.church_sync_snapshots from anon, authenticated;
grant execute on function public.upsert_church_snapshot(text, text, jsonb) to anon, authenticated;
grant execute on function public.fetch_church_snapshot(text, text) to anon, authenticated;
