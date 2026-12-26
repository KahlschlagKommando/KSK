alter table public.members
 add column rank_badge_order text[] not null default '{}';
comment on column public.members.rank_badge_order is
 'Individuelle Anzeigereihenfolge der Rangabzeichen im Profil. Keine Rangzuweisung.';
