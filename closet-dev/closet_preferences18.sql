-- OPTIONAL: isolated preferences storage. Run once in Supabase SQL Editor.
-- Does not touch any existing closet, item, membership, auth, or storage tables.
begin;
create table if not exists public.closet_user_preferences18 (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb
    check (jsonb_typeof(preferences) = 'object' and octet_length(preferences::text) <= 524288),
  updated_at timestamptz not null default now()
);
alter table public.closet_user_preferences18 enable row level security;
revoke all on public.closet_user_preferences18 from public, anon;
grant select, insert, update on public.closet_user_preferences18 to authenticated;
drop policy if exists closet_prefs18_select on public.closet_user_preferences18;
create policy closet_prefs18_select on public.closet_user_preferences18
  for select to authenticated using ((select auth.uid()) = owner_id);
drop policy if exists closet_prefs18_insert on public.closet_user_preferences18;
create policy closet_prefs18_insert on public.closet_user_preferences18
  for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists closet_prefs18_update on public.closet_user_preferences18;
create policy closet_prefs18_update on public.closet_user_preferences18
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
-- Atomic top-level patch prevents stale clients overwriting unrelated preference fields.
create or replace function public.closet_preferences18_patch(patch jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare result jsonb; caller uuid := auth.uid();
begin
  if caller is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if patch is null or jsonb_typeof(patch) <> 'object' or octet_length(patch::text) > 524288 then
    raise exception 'Invalid preferences patch' using errcode = '22023';
  end if;
  insert into public.closet_user_preferences18 as p(owner_id, preferences)
    values (caller, patch)
    on conflict(owner_id) do update
      set preferences = p.preferences || excluded.preferences, updated_at = now()
    returning preferences into result;
  return result;
end;
$$;
revoke all on function public.closet_preferences18_patch(jsonb) from public, anon;
grant execute on function public.closet_preferences18_patch(jsonb) to authenticated;
commit;
