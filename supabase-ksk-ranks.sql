alter table public.members
 add column additional_ranks text[] not null default '{}';
comment on column public.members.additional_ranks is
 'Zusätzliche Profilabzeichen. Nur rank bestimmt die Rangrechte. Frühere Trainingsstufen ergänzt die App.';
