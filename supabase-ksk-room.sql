-- KSK-Raum, after supabase-ksk-v1.5.sql
create table public.ksk_room (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 author text not null,
 channel text not null check(channel in ('notice','org','planning','dates','tips','food','records','gallery','pub','smoke','officers','ideas','poll')),
 body text not null check(length(trim(body)) between 1 and 2000),
 created_at timestamptz not null default now(),
 starts_at timestamptz,
 venue text check(length(venue)<=120),
 options text[],
 check ((channel='dates')=(starts_at is not null)),
 check (case when channel='poll' then options is not null and cardinality(options) between 2 and 6 and array_ndims(options)=1 and array_lower(options,1)=1 and array_position(options,null) is null and length(array_to_string(options,''))<=480 else options is null end)
);
create index ksk_room_channel_time on public.ksk_room(channel,created_at desc);
create index ksk_room_author on public.ksk_room(user_id);
create table public.ksk_response (
 entry_id uuid references public.ksk_room on delete cascade,
 user_id uuid default auth.uid() references auth.users on delete cascade,
 author text not null,
 choice smallint not null,
 primary key(entry_id,user_id)
);
create index ksk_response_author on public.ksk_response(user_id);
alter table public.ksk_room enable row level security;
alter table public.ksk_response enable row level security;
revoke all on public.ksk_room,public.ksk_response from public,anon,authenticated;
grant select,delete on public.ksk_room to authenticated;
grant insert(author,channel,body,starts_at,venue,options) on public.ksk_room to authenticated;
grant select,insert,update on public.ksk_response to authenticated;
create function ksk_private.room_access(topic text,writing boolean) returns boolean
 language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.members m where m.user_id=auth.uid() and
 (m.admin or case
 when topic='officers' or (topic='notice' and writing) then m.office in ('Präsident','Vice President') or m.additional_offices && array['Präsident','Vice President']
 when topic='org' then m.rank in ('Prospect','Full Member','First Three')
 when topic='poll' then m.rank in ('Full Member','First Three')
 else true end))
$$;
revoke all on function ksk_private.room_access(text,boolean) from public,anon;
grant execute on function ksk_private.room_access(text,boolean) to authenticated;
create policy room_read on public.ksk_room for select to authenticated using (ksk_private.room_access(channel,false));
create policy room_write on public.ksk_room for insert to authenticated with check (
 user_id=(select auth.uid()) and ksk_private.room_access(channel,true)
 and author=(select display_name from public.ksk_profiles where user_id=auth.uid()));
create policy room_remove on public.ksk_room for delete to authenticated using (
 ksk_private.room_access(channel,false) and (user_id=(select auth.uid()) or (select ksk_private.ksk_admin())));
create policy response_read on public.ksk_response for select to authenticated using (
 exists(select 1 from public.ksk_room r where r.id=entry_id));
create policy response_write on public.ksk_response for all to authenticated
 using (user_id=(select auth.uid()) and exists(select 1 from public.ksk_room r where r.id=entry_id))
 with check (user_id=(select auth.uid()) and author=(select display_name from public.ksk_profiles where user_id=auth.uid())
 and exists(select 1 from public.ksk_room r where r.id=entry_id and choice>=1 and
 ((r.channel='dates' and r.starts_at>now() and choice<=3) or (r.channel='poll' and choice<=cardinality(r.options)))));

create table ksk_private.room_presence(
 user_id uuid primary key references auth.users on delete cascade, seen_at timestamptz not null
);
revoke all on ksk_private.room_presence from public,anon,authenticated;
create function ksk_private.room_roster() returns table(user_id uuid,name text,rank text,office text,additional_offices text[],online boolean)
 language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.members m where m.user_id=auth.uid()) then return; end if;
 insert into ksk_private.room_presence values(auth.uid(),now())
 on conflict on constraint room_presence_pkey do update set seen_at=now();
 return query select m.user_id,m.name,m.rank,m.office,m.additional_offices,
 coalesce(p.seen_at>now()-interval '90 seconds',false)
 from public.members m left join ksk_private.room_presence p on p.user_id=m.user_id order by m.name;
end $$;
create function public.ksk_room_roster() returns table(user_id uuid,name text,rank text,office text,additional_offices text[],online boolean)
 language sql security invoker set search_path='' as $$select * from ksk_private.room_roster()$$;
revoke all on function ksk_private.room_roster(),public.ksk_room_roster() from public,anon;
grant execute on function ksk_private.room_roster(),public.ksk_room_roster() to authenticated;
