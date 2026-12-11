-- Mise à jour n°2 : relier les contenus aux profils (pour afficher le nom et l'avatar à côté des photos et commentaires).
-- À coller dans Supabase : SQL Editor > New query > Run.
alter table public.folded add constraint folded_profile_fk foreign key (user_id) references public.profiles(id) on delete cascade;
alter table public.comments add constraint comments_profile_fk foreign key (user_id) references public.profiles(id) on delete cascade;
alter table public.suggestions add constraint suggestions_profile_fk foreign key (user_id) references public.profiles(id) on delete cascade;
notify pgrst, 'reload schema';
