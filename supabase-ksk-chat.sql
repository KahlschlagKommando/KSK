-- Apply once after the base supabase.sql. The live KSK database already has this migration.
begin;
create schema if not exists ksk_private;
revoke all on schema ksk_private from public, anon, authenticated;
create table if not exists ksk_private.admin_invites(email text primary key);
revoke all on ksk_private.admin_invites from public, anon, authenticated;
create table public.ksk_ranks(name text primary key check(char_length(name) between 1 and 80),duties text not null default '' check(char_length(duties)<=1000),sort_order integer not null default 100);
create table public.ksk_offices(name text primary key check(char_length(name)<=80),duties text not null default '' check(char_length(duties)<=1000));
insert into public.ksk_ranks(name,duties,sort_order) values
('Hangaround','Ein gemeinsames Workout absolvieren und einen Proteinshake trinken.',10),
('Prospect','60 kg Bankdrücken als Rangprüfung.',20),
('Full Member','100 kg Bankdrücken und 200 kg Beinpresse als Rangprüfung.',30),
('First Three','Gründungsmitglieder des Kommandos.',40);
insert into public.ksk_offices(name,duties) values
('','Kein Amt'),('Präsident','Organisation und Leitung des Kommandos.'),('Vice President','Vertretung des Präsidenten.'),('Hookah-Commander','Organisation der Shisha-Runden.'),('Minister of Excuses','Sammelt die kreativen Ausreden für verpasste Trainingseinheiten.'),('Training Commander','Koordination gemeinsamer Trainingseinheiten.'),('Event Commander','Organisation von Gruppentreffen und Events.');
insert into public.ksk_ranks(name,duties) select distinct rank,'' from public.members where rank<>'' on conflict do nothing;
insert into public.ksk_offices(name,duties) select distinct office,'' from public.members on conflict do nothing;
alter table public.members add constraint ksk_member_rank_fk foreign key(rank) references public.ksk_ranks(name);
alter table public.members add constraint ksk_member_office_fk foreign key(office) references public.ksk_offices(name);
create table public.ksk_profiles(user_id uuid primary key references auth.users(id) on delete cascade,display_name text not null check(char_length(display_name) between 1 and 80),created_at timestamptz not null default now());
create table public.ksk_chat(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,author text not null check(char_length(author) between 1 and 80),body text not null check(char_length(btrim(body)) between 1 and 2000),created_at timestamptz not null default now());
create index ksk_chat_created_idx on public.ksk_chat(created_at desc,id);
alter table public.ksk_ranks enable row level security;
alter table public.ksk_offices enable row level security;
alter table public.ksk_profiles enable row level security;
alter table public.ksk_chat enable row level security;
revoke all on public.ksk_ranks,public.ksk_offices,public.ksk_profiles,public.ksk_chat from anon,authenticated;
grant select,insert,update on public.ksk_ranks,public.ksk_offices to authenticated;
grant select on public.ksk_profiles to authenticated;
grant select,delete on public.ksk_chat to authenticated;
grant insert(user_id,author,body) on public.ksk_chat to authenticated;
create policy ksk_rank_read on public.ksk_ranks for select to authenticated using ((select auth.uid()) is not null);
create policy ksk_rank_insert on public.ksk_ranks for insert to authenticated with check ((select public.ksk_admin()));
create policy ksk_rank_update on public.ksk_ranks for update to authenticated using ((select public.ksk_admin())) with check ((select public.ksk_admin()));
create policy ksk_office_read on public.ksk_offices for select to authenticated using ((select auth.uid()) is not null);
create policy ksk_office_insert on public.ksk_offices for insert to authenticated with check ((select public.ksk_admin()));
create policy ksk_office_update on public.ksk_offices for update to authenticated using ((select public.ksk_admin())) with check ((select public.ksk_admin()));
create policy ksk_profile_read on public.ksk_profiles for select to authenticated using(user_id=(select auth.uid()) or (select public.ksk_admin()));
create policy ksk_chat_read on public.ksk_chat for select to authenticated using(exists(select 1 from public.ksk_profiles p where p.user_id=(select auth.uid())));
create policy ksk_chat_insert on public.ksk_chat for insert to authenticated with check(user_id=(select auth.uid()) and author=(select p.display_name from public.ksk_profiles p where p.user_id=(select auth.uid())));
create policy ksk_chat_delete on public.ksk_chat for delete to authenticated using(user_id=(select auth.uid()) or (select public.ksk_admin()));
create function ksk_private.create_profile() returns trigger language plpgsql security definer set search_path='' as $$
declare display text; invited text;
begin
 if new.email_confirmed_at is null or new.email is null then return new; end if;
 display := left(coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'),''),'Mitglied '||left(new.id::text,8)),80);
 insert into public.ksk_profiles(user_id,display_name) values(new.id,display) on conflict(user_id) do nothing;
 delete from ksk_private.admin_invites where email=lower(new.email) returning email into invited;
 if invited is not null then
   insert into public.members(user_id,name,rank,office,admin) values(new.id,display,'First Three','Präsident',true)
   on conflict(user_id) do update set admin=true;
 end if;
 return new;
end $$;
revoke all on function ksk_private.create_profile() from public,anon,authenticated;
create trigger ksk_confirmed_profile after insert or update of email_confirmed_at on auth.users for each row execute function ksk_private.create_profile();
insert into public.ksk_profiles(user_id,display_name)
select u.id,left(coalesce(nullif(btrim(m.name),''),nullif(btrim(u.raw_user_meta_data->>'display_name'),''),'Mitglied '||left(u.id::text,8)),80)
from auth.users u left join public.members m on m.user_id=u.id where u.email_confirmed_at is not null and u.email is not null on conflict do nothing;
commit;
begin;
alter function public.ksk_admin() set schema ksk_private;
alter function public.ksk_member() set schema ksk_private;
grant usage on schema ksk_private to authenticated;
revoke all on function ksk_private.ksk_admin(),ksk_private.ksk_member() from public,anon;
grant execute on function ksk_private.ksk_admin(),ksk_private.ksk_member() to authenticated;
revoke all on ksk_private.admin_invites from public,anon,authenticated;
commit;
