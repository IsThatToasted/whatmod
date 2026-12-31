create table cmfrt_private.access12(
 id uuid primary key default gen_random_uuid(), space text not null, email text not null,
 member uuid references auth.users(id) on delete cascade, inviter uuid not null,
 rights text not null check(rights ~ '^[aeds]{0,4}$'), created timestamptz default now(),unique(space,email),unique(space,member));
alter table cmfrt_private.access12 enable row level security;
revoke all on cmfrt_private.access12 from public,anon,authenticated;
create function public.closet_access12(op text, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); mail text; home text; room text:=payload->>'room'; owner boolean; perm text; target text; flags text:=coalesce(payload->>'rights',''); rec cmfrt_private.access12;
 b jsonb; revno bigint; item jsonb:=payload->'item'; prior jsonb; entry text:=item->>'id'; res jsonb;
begin
 select lower(email) into mail from auth.users where id=u and email_confirmed_at is not null and not is_anonymous;
 if mail is null then raise exception 'Verified login required';end if;
 home:=case when cmfrt_private.is_member() then 'shared' else u::text end;
 room:=coalesce(room,home);owner:=room=home;
 if op='list' then
 return jsonb_build_object('home',home,'invites',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'room',a.space,'from',v.email,'rights',a.rights,'accepted',a.member=u)) from cmfrt_private.access12 a join auth.users v on v.id=a.inviter where a.member=u or (a.member is null and a.email=mail and a.created>now()-interval '14 days')),'[]'));
 end if;
 if op='accept' then
 update cmfrt_private.access12 set member=u where id=(payload->>'id')::uuid and email=mail and member is null and created>now()-interval '14 days';
 if not found then raise exception 'Invitation unavailable';end if;return 'true';
 end if;
 if op='leave' then delete from cmfrt_private.access12 where id=(payload->>'id')::uuid and (member=u or (member is null and email=mail));return 'true';end if;
 if owner then perm:='aeds';else
 select rights into perm from cmfrt_private.access12 where space=room and member=u for share;
 if perm is null then raise exception 'Access ended';end if;end if;
 if op='members' and owner then return coalesce((select jsonb_agg(jsonb_build_object('id',id,'email',email,'rights',rights,'active',member is not null,'expired',created<now()-interval '14 days')) from cmfrt_private.access12 where space=room),'[]');end if;
 if op='invite' and strpos(perm,'s')>0 then
 target:=lower(trim(payload->>'email'));
 if target=mail or length(target)>254 or target !~ '^[^ @]+@[^ @]+[.][^ @]+$' or (not owner and flags<>'') then raise exception 'Use another email. Delegated invites are view only.';end if;
 if (select count(*) from cmfrt_private.access12 where space=room)>=30 then raise exception 'Closet invite limit reached';end if;
 insert into cmfrt_private.access12(space,email,inviter,rights) values(room,target,u,flags);return 'true';end if;
 if op='rights' and owner then update cmfrt_private.access12 set rights=flags where space=room and id=(payload->>'id')::uuid;return 'true';end if;
 if op='remove' and owner then delete from cmfrt_private.access12 where space=room and id=(payload->>'id')::uuid;return 'true';end if;
 if room='shared' then select body,rev into b,revno from public.cmfrt_closet where id=1 for update;
 else select body,rev into b,revno from public.personal_closets where owner_id=room::uuid for update;end if;
 if b is null then raise exception 'Unknown closet';end if;
 if op='read' then return jsonb_build_object('rev',revno,'rights',perm,'items',b->'items','extra',coalesce((select jsonb_agg(x) from jsonb_array_elements(b->'extra') x where coalesce(x->>'kind','') in ('','brand','wearer','variant') and coalesce(x->>'section','')<>'sizing'),'[]'));end if;
 if (payload->>'rev')::bigint is distinct from revno then raise exception 'Closet changed. Reopen and try again.';end if;
 select x into prior from jsonb_array_elements(b->'items') x where x->>'id'=entry;
 if op='delete' and prior is not null and strpos(perm,'d')>0 then
 res:=(select coalesce(jsonb_agg(x),'[]') from jsonb_array_elements(b->'items') x where x->>'id'<>entry);
 elsif (op='add' and prior is null and strpos(perm,'a')>0) or (op='edit' and prior is not null and strpos(perm,'e')>0) then
 if not coalesce(item->>'style' not in ('constructor','__proto__','prototype') and entry ~ '^[a-z][a-z0-9]{6,40}$' and jsonb_typeof(item->'style') in ('number','string') and item->>'style' ~ '^[a-zA-Z0-9:_-]{1,70}$' and length(item->>'size') between 1 and 24 and length(item->>'note')<=500 and length(item->>'color') between 1 and 100 and (item->>'qty')::int between 1 and 999 and (item->>'person')::int between 1 and 50 and (item->>'mode')::int in(1,2),false) then raise exception 'Invalid item';end if;
 item:=jsonb_build_object('id',entry,'style',item->'style','color',item->>'color','size',item->>'size','note',item->>'note','qty',(item->>'qty')::int,'person',(item->>'person')::int,'mode',(item->>'mode')::int);
 if prior is null then res:=jsonb_build_array(item)||(b->'items');else res:=(select jsonb_agg(case when x->>'id'=entry then item else x end) from jsonb_array_elements(b->'items') x);end if;
 else raise exception 'Permission denied';end if;
 if (select count(*) from jsonb_array_elements(res) x where x->>'id'=entry)>1 then raise exception 'Duplicate item';end if;
 if room='shared' then update public.cmfrt_closet set body=jsonb_set(b,'{items}',res),rev=rev+1 where id=1;
 else update public.personal_closets set body=jsonb_set(b,'{items}',res),rev=rev+1 where owner_id=room::uuid;end if;return 'true';
end $$;
revoke all on function public.closet_access12(text,jsonb) from public,anon;
grant execute on function public.closet_access12(text,jsonb) to authenticated;
