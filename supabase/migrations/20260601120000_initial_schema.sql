create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  display_name text not null,
  username text not null,
  avatar_path text,
  is_verified boolean default false,
  bio text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  profile_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  caption text,
  aspect_ratio text not null default '1:1',
  fit_mode text not null default 'cover',
  likes_count int default 0,
  simulated_date text,
  status text default 'draft',
  is_public boolean default false,
  share_token uuid unique,
  public_shared_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.post_slides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade not null,
  storage_path text not null,
  media_type text not null,
  mime_type text,
  original_name text,
  size_bytes bigint,
  width int,
  height int,
  duration numeric,
  order_index int not null default 0,
  created_at timestamptz default now()
);

create index if not exists profiles_user_id_idx on public.profiles(user_id);
create index if not exists posts_user_id_idx on public.posts(user_id);
create index if not exists posts_profile_id_idx on public.posts(profile_id);
create index if not exists posts_share_token_idx on public.posts(share_token) where share_token is not null;
create index if not exists post_slides_user_id_idx on public.post_slides(user_id);
create index if not exists post_slides_post_id_order_idx on public.post_slides(post_id, order_index);

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_slides enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = user_id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = user_id);

create policy "posts_select_own" on public.posts for select using (auth.uid() = user_id);
create policy "posts_insert_own" on public.posts for insert with check (auth.uid() = user_id);
create policy "posts_update_own" on public.posts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "posts_delete_own" on public.posts for delete using (auth.uid() = user_id);

create policy "post_slides_select_own" on public.post_slides for select using (auth.uid() = user_id);
create policy "post_slides_insert_own" on public.post_slides for insert with check (auth.uid() = user_id);
create policy "post_slides_update_own" on public.post_slides for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "post_slides_delete_own" on public.post_slides for delete using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-avatars', 'profile-avatars', false, 5242880, array['image/png', 'image/jpeg', 'image/webp']),
  ('post-media', 'post-media', false, 104857600, array['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update set public = excluded.public;

create policy "profile_avatars_read_own" on storage.objects for select using (
  bucket_id = 'profile-avatars' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "profile_avatars_insert_own" on storage.objects for insert with check (
  bucket_id = 'profile-avatars' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "profile_avatars_delete_own" on storage.objects for delete using (
  bucket_id = 'profile-avatars' and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "post_media_read_own" on storage.objects for select using (
  bucket_id = 'post-media' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "post_media_insert_own" on storage.objects for insert with check (
  bucket_id = 'post-media' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "post_media_delete_own" on storage.objects for delete using (
  bucket_id = 'post-media' and auth.uid()::text = (storage.foldername(name))[1]
);
