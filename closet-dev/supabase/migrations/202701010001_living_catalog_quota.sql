-- Additive, isolated catalog-scan quota. Existing closet/auth policies are untouched.
create table if not exists public.oc_living_scan_quota (
  day date not null,
  subject uuid not null,
  scans integer not null check (scans >= 0),
  primary key (day,subject)
);
alter table public.oc_living_scan_quota enable row level security;
revoke all on table public.oc_living_scan_quota from public, anon, authenticated;
grant select, insert, update, delete on table public.oc_living_scan_quota to service_role;
create or replace function public.oc_living_take_scan(p_user uuid)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  d date := (now() at time zone 'UTC')::date;
  global_id constant uuid := '00000000-0000-0000-0000-000000000000';
  changed integer;
begin
  if p_user is null or p_user = global_id then return false; end if;
  delete from public.oc_living_scan_quota where day < d - 2;
  insert into public.oc_living_scan_quota as q (day,subject,scans)
    values (d,p_user,1)
    on conflict (day,subject) do update set scans=q.scans+1 where q.scans<10
    returning scans into changed;
  if changed is null then return false; end if;
  changed := null;
  insert into public.oc_living_scan_quota as q (day,subject,scans)
    values (d,global_id,1)
    on conflict (day,subject) do update set scans=q.scans+1 where q.scans<250
    returning scans into changed;
  return changed is not null;
end;
$$;
revoke all on function public.oc_living_take_scan(uuid) from public, anon, authenticated;
grant execute on function public.oc_living_take_scan(uuid) to service_role;
