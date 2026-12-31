-- Apply in staging before deploying the client. Existing shared table and policies stay intact.
begin;
create table public.personal_closets (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 rev bigint not null default 0 check (rev>=0),
 body jsonb not null default '{"items":[],"extra":[]}'::jsonb,
 check (jsonb_typeof(body->'items')='array' and jsonb_typeof(body->'extra')='array'
 and body ?& array['items','extra'] and octet_length(body::text)<=1048576)
);
alter table public.personal_closets enable row level security;
revoke all on public.personal_closets from public, anon, authenticated;
grant select, insert, update(body,rev) on public.personal_closets to authenticated;
create policy own_closet on public.personal_closets for all to authenticated
 using (owner_id=(select auth.uid()) and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false)
 with check (owner_id=(select auth.uid()) and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false);
commit;
