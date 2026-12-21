begin;
alter table public.members add column if not exists additional_offices text[] not null default '{}';
create policy ksk_chat_approved_member on public.ksk_chat as restrictive for all to authenticated
using ((select ksk_private.ksk_member()))
with check ((select ksk_private.ksk_member()));
commit;

