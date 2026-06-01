alter table public.posts
  add column if not exists is_public boolean default false,
  add column if not exists share_token uuid unique,
  add column if not exists public_shared_at timestamptz;

create index if not exists posts_share_token_idx on public.posts(share_token) where share_token is not null;
