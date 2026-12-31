-- Staging only. Supply two distinct existing test user UUIDs via psql -v first=... -v second=...
begin;
set local role authenticated;
select set_config('request.jwt.claims',json_build_object('sub', :'first','role','authenticated')::text,true);
insert into public.personal_closets(owner_id) values(auth.uid()) on conflict do nothing;
select set_config('test.first',auth.uid()::text,true);
select set_config('request.jwt.claims',json_build_object('sub', :'second','role','authenticated')::text,true);
do $$
declare other uuid:=current_setting('test.first')::uuid;
begin
 if auth.uid() is null or auth.uid()=other then raise exception 'Choose distinct accounts'; end if;
 if exists(select 1 from public.personal_closets where owner_id=other) then raise exception 'Cross-account read'; end if;
 update public.personal_closets set rev=rev+1 where owner_id=other;
 if found then raise exception 'Cross-account update'; end if;
 if exists(select 1 from public.cmfrt_closet) then raise exception 'Second test account can read shared closet'; end if;
 insert into public.personal_closets(owner_id) values(auth.uid()) on conflict do nothing;
 update public.personal_closets set rev=rev+1 where owner_id=auth.uid();
 if not found then raise exception 'Owner cannot update'; end if;
end $$;
rollback;
