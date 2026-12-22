-- PulseBoard Supabase Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  circle text not null default 'Campus',
  type text not null check (type in ('Need Help', 'Offering', 'Update')),
  status text not null default 'open' check (status in ('open', 'resolved')),
  title text not null,
  description text not null default '',
  area text not null default 'Community Area',
  author_name text not null default 'Guest Builder',
  helpful_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_name text not null default 'Guest Builder',
  message text not null,
  created_at timestamptz not null default now()
);

-- If upgrading an existing table, ensure new columns exist
alter table public.posts add column if not exists circle text not null default 'Campus';
alter table public.posts add column if not exists helpful_count integer not null default 0;

-- Enable Row Level Security with guest-friendly public policies (hackathon demo access)
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.posts to anon, authenticated;
grant select, insert on public.replies to anon, authenticated;

alter table public.posts enable row level security;
alter table public.replies enable row level security;

drop policy if exists "Allow public read posts" on public.posts;
create policy "Allow public read posts" on public.posts
  for select using (true);

drop policy if exists "Allow public insert posts" on public.posts;
create policy "Allow public insert posts" on public.posts
  for insert with check (true);

drop policy if exists "Allow public update posts" on public.posts;
create policy "Allow public update posts" on public.posts
  for update using (true);

drop policy if exists "Allow public read replies" on public.replies;
create policy "Allow public read replies" on public.replies
  for select using (true);

drop policy if exists "Allow public insert replies" on public.replies;
create policy "Allow public insert replies" on public.replies
  for insert with check (true);

-- Enable Realtime updates (safe if already added)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'posts'
  ) then
    alter publication supabase_realtime add table public.posts;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'replies'
  ) then
    alter publication supabase_realtime add table public.replies;
  end if;
end $$;

-- Seed data only if table is empty
insert into public.posts (circle, type, status, title, description, area, author_name, helpful_count)
select * from (
  values
    ('Campus', 'Need Help', 'open', 'Need USB-C Laptop Charger for 2 hours', 'Battery at 8% near Library 3rd floor. Happy to leave my ID while borrowing.', 'Main Library', 'Amina K.', 3),
    ('Campus', 'Offering', 'open', 'Sharing Physics 101 Exam Summary Notes', 'Clean 4-page mobile PDF covering chapters 1-5 with solved examples.', 'Science Block', 'Tarek M.', 7),
    ('Neighborhood', 'Update', 'resolved', 'West Gate Shuttle Running 15m Late', 'Roadwork near the main intersection. Next shuttle arrives around 10:15 AM.', 'West Gate', 'Sadia R.', 5),
    ('Tech Event', 'Offering', 'open', 'Extra Power Strip at Table 4', 'Have 3 free sockets near the main hackathon stage if anyone needs power.', 'Main Hall', 'Daniel O.', 4)
) as seed(circle, type, status, title, description, area, author_name, helpful_count)
where not exists (select 1 from public.posts limit 1);
