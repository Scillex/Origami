-- OSE · Origami Search Engine : base de données communautaire
-- À coller dans Supabase : SQL Editor > New query > Run.
-- Les modèles restent dans models.js ; ici : profils, likes, « I folded it », commentaires, suggestions.

-- 1. Profils (créés automatiquement à la première connexion) -------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (char_length(username) between 1 and 40),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.moderators (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_moderator()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.moderators where user_id = auth.uid())
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(left(new.raw_user_meta_data->>'user_name', 40), ''),
      nullif(left(new.raw_user_meta_data->>'full_name', 40), ''),
      'folder-' || left(new.id::text, 6)
    ),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Likes ----------------------------------------------------------------------
create table public.likes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  model_id text not null check (char_length(model_id) <= 100),
  created_at timestamptz not null default now(),
  primary key (user_id, model_id)
);

create view public.like_counts as
  select model_id, count(*)::int as n from public.likes group by model_id;

-- 3. « I folded it » : photos de plieurs, validées par un modérateur ---------------
create table public.folded (
  id uuid primary key default gen_random_uuid(),
  model_id text not null check (char_length(model_id) <= 100),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  photo_path text not null check (char_length(photo_path) <= 200),
  caption text check (char_length(caption) <= 300),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  moderator_note text,
  created_at timestamptz not null default now()
);

-- 4. Commentaires modérés ----------------------------------------------------------
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  model_id text not null check (char_length(model_id) <= 100),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  moderator_note text,
  created_at timestamptz not null default now()
);

-- 5. Suggestions de modèles ("Add a model") ------------------------------------------
create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  designer text check (char_length(designer) <= 120),
  source_url text check (char_length(source_url) <= 300),
  note text check (char_length(note) <= 1000),
  status text not null default 'open' check (status in ('open', 'added', 'declined')),
  created_at timestamptz not null default now()
);

create index on public.folded (model_id, status);
create index on public.comments (model_id, status);

-- 6. Sécurité (RLS) : chacun ne voit et ne fait que ce qui est permis -----------------
alter table public.profiles enable row level security;
alter table public.moderators enable row level security;
alter table public.likes enable row level security;
alter table public.folded enable row level security;
alter table public.comments enable row level security;
alter table public.suggestions enable row level security;

create policy "profiles: lecture publique" on public.profiles for select using (true);
create policy "profiles: modifier le sien" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create policy "likes: lecture publique" on public.likes for select using (true);
create policy "likes: ajouter le sien" on public.likes for insert with check (user_id = auth.uid());
create policy "likes: retirer le sien" on public.likes for delete using (user_id = auth.uid());

create policy "folded: voir approuvé, le sien, ou modérateur" on public.folded for select
  using (status = 'approved' or user_id = auth.uid() or public.is_moderator());
create policy "folded: envoyer (en attente)" on public.folded for insert
  with check (user_id = auth.uid() and status = 'pending' and moderator_note is null);
create policy "folded: modérer" on public.folded for update
  using (public.is_moderator()) with check (public.is_moderator());
create policy "folded: supprimer le sien ou modérateur" on public.folded for delete
  using (user_id = auth.uid() or public.is_moderator());

create policy "comments: voir approuvé, le sien, ou modérateur" on public.comments for select
  using (status = 'approved' or user_id = auth.uid() or public.is_moderator());
create policy "comments: envoyer (en attente)" on public.comments for insert
  with check (user_id = auth.uid() and status = 'pending' and moderator_note is null);
create policy "comments: modérer" on public.comments for update
  using (public.is_moderator()) with check (public.is_moderator());
create policy "comments: supprimer le sien ou modérateur" on public.comments for delete
  using (user_id = auth.uid() or public.is_moderator());

create policy "suggestions: voir les siennes ou modérateur" on public.suggestions for select
  using (user_id = auth.uid() or public.is_moderator());
create policy "suggestions: envoyer" on public.suggestions for insert
  with check (user_id = auth.uid() and status = 'open');
create policy "suggestions: modérer" on public.suggestions for update
  using (public.is_moderator()) with check (public.is_moderator());

-- La table moderators n'a aucune règle : personne ne peut la lire ni la modifier depuis le site.

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.likes, public.folded, public.comments, public.like_counts to anon, authenticated;
grant update on public.profiles to authenticated;
grant insert, delete on public.likes to authenticated;
grant insert, update, delete on public.folded, public.comments to authenticated;
grant select, insert, update on public.suggestions to authenticated;

-- 7. Stockage des photos (5 Mo max, JPG/PNG/WebP, dossier au nom de l'utilisateur) ------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('folded', 'folded', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "folded photos: envoyer dans son dossier" on storage.objects for insert to authenticated
  with check (bucket_id = 'folded' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "folded photos: supprimer les siennes ou modérateur" on storage.objects for delete to authenticated
  using (bucket_id = 'folded' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_moderator()));

-- 8. Après ta première connexion sur le site, devenir modérateur (remplace l'e-mail) :
-- insert into public.moderators (user_id) select id from auth.users where email = 'ton-email@exemple.com';
