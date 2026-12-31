-- Private closet photo storage. Only members of the matching closet can access it.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('closet-photos','closet-photos',false,524288,array['image/jpeg'])
on conflict (id) do nothing;
create function cmfrt_private.photo_right13(room text, write_access boolean)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and not u.is_anonymous)
 and (
  (room='shared' and cmfrt_private.is_member())
  or (room=auth.uid()::text and not cmfrt_private.is_member())
  or exists(select 1 from cmfrt_private.access12 a
    where a.space=room and a.member=auth.uid() and (not write_access or strpos(a.rights,'a')>0))
 );
$$;
revoke all on function cmfrt_private.photo_right13(text,boolean) from public,anon;
grant execute on function cmfrt_private.photo_right13(text,boolean) to authenticated;
create policy closet_photo_read13 on storage.objects for select to authenticated
 using(bucket_id='closet-photos' and cmfrt_private.photo_right13((storage.foldername(name))[1],false));
create policy closet_photo_upload13 on storage.objects for insert to authenticated
 with check(bucket_id='closet-photos' and name ~ '^(shared|[0-9a-f-]{36})/[0-9a-f-]{36}\.jpg$'
 and cmfrt_private.photo_right13((storage.foldername(name))[1],true));
create or replace function public.closet_access12(op text, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); mail text; home text; room text:=payload->>'room'; owner boolean; perm text; target text; flags text:=coalesce(payload->>'rights',''); rec cmfrt_private.access12;
 b jsonb; extras jsonb:=coalesce(payload->'extras','[]'::jsonb); rowextra jsonb; k text; revno bigint; item jsonb:=payload->'item'; prior jsonb; entry text:=item->>'id'; res jsonb;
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
 if op='read' then return jsonb_build_object('rev',revno,'rights',perm,'items',b->'items','extra',coalesce((select jsonb_agg(x) from jsonb_array_elements(b->'extra') x where coalesce(x->>'kind','') in ('','brand','wearer','variant','preview') and coalesce(x->>'section','')<>'sizing'),'[]'));end if;
 if (payload->>'rev')::bigint is distinct from revno then raise exception 'Closet changed. Reopen and try again.';end if;
 select x into prior from jsonb_array_elements(b->'items') x where x->>'id'=entry;
 if op='delete' and prior is not null and strpos(perm,'d')>0 then
 res:=(select coalesce(jsonb_agg(x),'[]') from jsonb_array_elements(b->'items') x where x->>'id'<>entry);
 elsif (op in ('add','add_catalog') and prior is null and strpos(perm,'a')>0) or (op='edit' and prior is not null and strpos(perm,'e')>0) then
 if not coalesce(item->>'style' not in ('constructor','__proto__','prototype') and entry ~ '^[a-z][a-z0-9]{6,40}$' and jsonb_typeof(item->'style') in ('number','string') and item->>'style' ~ '^[a-zA-Z0-9:_-]{1,70}$' and length(item->>'size') between 1 and 24 and length(item->>'note')<=500 and length(item->>'color') between 1 and 100 and (item->>'qty')::int between 1 and 999 and (item->>'person')::int between 1 and 50 and (item->>'mode')::int in(1,2),false) then raise exception 'Invalid item';end if;
 item:=jsonb_build_object('id',entry,'style',item->'style','color',item->>'color','size',item->>'size','note',item->>'note','qty',(item->>'qty')::int,'person',(item->>'person')::int,'mode',(item->>'mode')::int);
 if op='add_catalog' then
  if jsonb_typeof(extras)<>'array' or jsonb_array_length(extras)>3 then raise exception 'Invalid catalog additions';end if;
  for rowextra in select value from jsonb_array_elements(extras) loop
   k:=coalesce(rowextra->>'kind','');
   if not coalesce(
    rowextra->>'id' ~ '^[a-z][a-z0-9]{6,40}$' and jsonb_typeof(rowextra->'id')='string'
    and length(rowextra->>'title') between 1 and 100 and length(rowextra->>'color')<=100
    and length(rowextra->>'url')<=2048
    and (rowextra->>'url'='' or rowextra->>'url' ~ '^https://[^[:space:]]+$' or rowextra->>'url' ~ ('^closet-photo:'||room||'/[0-9a-f-]{36}\.jpg$'))
    and not exists(select 1 from jsonb_array_elements(b->'extra') v where v->>'id'=rowextra->>'id')
    and (
     (k='brand' and rowextra->>'url'='' and rowextra->>'color'='')
     or (k='' and rowextra->>'id'=item->>'style' and rowextra->>'color'=item->>'color'
       and rowextra->>'section' in ('comfrt','vs','streetwear') and length(rowextra->>'cat') between 1 and 80
       and not exists(select 1 from jsonb_array_elements(b->'extra') v where coalesce(v->>'kind','')='' and coalesce(v->>'section','comfrt')=rowextra->>'section' and coalesce(v->>'brand','')=coalesce(rowextra->>'brand','') and lower(v->>'title')=lower(rowextra->>'title')))
     or (k='variant' and rowextra->'parent'=item->'style' and rowextra->>'color'=item->>'color'
       and not exists(select 1 from jsonb_array_elements(b->'extra') v where v->>'kind'='variant' and v->'parent'=rowextra->'parent' and lower(v->>'color')=lower(rowextra->>'color')))
    ),false) then raise exception 'Invalid or duplicate catalog entry';end if;
   -- Allow only catalog fields. Guests cannot write sizing or permission metadata.
   rowextra:=jsonb_build_object('id',rowextra->>'id','title',rowextra->>'title','color',rowextra->>'color','url',rowextra->>'url')||
      case when k='brand' then jsonb_build_object('kind','brand') when k='variant' then jsonb_build_object('kind','variant','parent',rowextra->'parent')
      else jsonb_build_object('section',rowextra->>'section','cat',rowextra->>'cat','brand',left(coalesce(rowextra->>'brand',''),60),'line',left(coalesce(rowextra->>'line',''),60),'number',left(coalesce(rowextra->>'number',''),35),'archive',coalesce(rowextra->'archive','false'::jsonb)='true'::jsonb) end;
   b:=jsonb_set(b,'{extra}',jsonb_build_array(rowextra)||(b->'extra'));
  end loop;
 end if;
 if prior is null then res:=jsonb_build_array(item)||(b->'items');else res:=(select jsonb_agg(case when x->>'id'=entry then item else x end) from jsonb_array_elements(b->'items') x);end if;
 else raise exception 'Permission denied';end if;
 if (select count(*) from jsonb_array_elements(res) x where x->>'id'=entry)>1 then raise exception 'Duplicate item';end if;
 if room='shared' then update public.cmfrt_closet set body=jsonb_set(b,'{items}',res),rev=rev+1 where id=1;
 else update public.personal_closets set body=jsonb_set(b,'{items}',res),rev=rev+1 where owner_id=room::uuid;end if;return 'true';
end $$;
revoke all on function public.closet_access12(text,jsonb) from public,anon;
grant execute on function public.closet_access12(text,jsonb) to authenticated;
