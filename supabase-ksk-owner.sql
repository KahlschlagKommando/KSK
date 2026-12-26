-- Run once after the sole owner has confirmed the account email.
create table ksk_private.admin_owner (
 singleton boolean primary key default true check(singleton),
 user_id uuid not null unique,
 email text not null
);
revoke all on ksk_private.admin_owner from public,anon,authenticated;
do $$
begin
 if (select count(*) from public.members where admin) <> 1 then
  raise exception 'Genau ein Admin erforderlich';
 end if;
 insert into ksk_private.admin_owner(user_id,email)
 select u.id,lower(u.email) from public.members m join auth.users u on u.id=m.user_id
 where m.admin and u.email_confirmed_at is not null and u.deleted_at is null and u.email<>'';
 if not found then raise exception 'Bestätigtes Admin-Konto erforderlich'; end if;
end $$;

create or replace function ksk_private.ksk_admin() returns boolean
 language sql stable security definer set search_path='' as $$
 select exists(
  select 1 from ksk_private.admin_owner a
  join auth.users u on u.id=a.user_id
  join public.members m on m.user_id=a.user_id
  where a.user_id=auth.uid() and m.admin and u.deleted_at is null
   and u.email_confirmed_at is not null and lower(u.email)=a.email
 )
$$;
revoke all on function ksk_private.ksk_admin() from public,anon;
grant execute on function ksk_private.ksk_admin() to authenticated;

-- Prevent delegation and accidental loss of the owner's admin flag.
create policy owner_only_admin_flag on public.members as restrictive
 for insert to authenticated with check (admin=(user_id=(select auth.uid())));
create policy preserve_owner_admin_flag on public.members as restrictive
 for update to authenticated using (true) with check (admin=(user_id=(select auth.uid())));

create function ksk_private.registration_list()
 returns table(user_id uuid,display_name text,created_at timestamptz,confirmed boolean)
 language sql stable security definer set search_path='' as $$
 select u.id,coalesce(p.display_name,'Mitglied'),u.created_at,u.email_confirmed_at is not null
 from auth.users u left join public.ksk_profiles p on p.user_id=u.id
 where (select ksk_private.ksk_admin()) and u.deleted_at is null
 order by u.created_at desc
$$;
create function public.ksk_registrations()
 returns table(user_id uuid,display_name text,created_at timestamptz,confirmed boolean)
 language sql stable security invoker set search_path='' as $$
 select * from ksk_private.registration_list()
$$;
revoke all on function ksk_private.registration_list(),public.ksk_registrations() from public,anon;
grant execute on function ksk_private.registration_list(),public.ksk_registrations() to authenticated;
