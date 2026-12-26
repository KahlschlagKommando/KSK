alter table public.members
 add column office_badge_order text[] not null default '{}';
comment on column public.members.office_badge_order is
 'Individuelle Reihenfolge der Amtsabzeichen im Profil, unabhängig vom Hauptamt.';
