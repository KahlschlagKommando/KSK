-- Run once in a NEW Supabase project.
create table public.members(user_id uuid primary key references auth.users(id) on delete cascade,name text not null,rank text not null default 'Hangaround',office text not null default '',admin boolean not null default false);
create table public.backups(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb not null);
create table public.posts(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,author text not null,kind text not null check(kind in ('Feed','Verabredung','Challenge','Rekord','Auszeichnung','Plan')),title text not null,payload jsonb not null,created_at timestamptz not null default now());
alter table public.members enable row level security;
alter table public.backups enable row level security;
alter table public.posts enable row level security;
create function public.ksk_member() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.members where user_id=auth.uid())$$;
create function public.ksk_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.members where user_id=auth.uid() and admin)$$;
revoke all on function public.ksk_member() from public;
revoke all on function public.ksk_admin() from public;
grant execute on function public.ksk_member(),public.ksk_admin() to authenticated;
create policy member_read on public.members for select to authenticated using(user_id=auth.uid() or public.ksk_admin());
create policy member_insert on public.members for insert to authenticated with check(public.ksk_admin());
create policy member_update on public.members for update to authenticated using(public.ksk_admin()) with check(public.ksk_admin());
create policy backup_owner on public.backups for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy post_read on public.posts for select to authenticated using(public.ksk_member());
create policy post_insert on public.posts for insert to authenticated with check(public.ksk_member() and user_id=auth.uid() and author=(select name from public.members where user_id=auth.uid()));
create policy post_delete on public.posts for delete to authenticated using(public.ksk_member() and (user_id=auth.uid() or public.ksk_admin()));
grant select,insert,update on public.members to authenticated;
grant select,insert,update,delete on public.backups to authenticated;
grant select,insert,delete on public.posts to authenticated;
-- AFTER registering your first account, replace UUID and execute separately:
-- insert into public.members(user_id,name,rank,office,admin) values ('YOUR-UUID','Max','First Three','Präsident',true);
