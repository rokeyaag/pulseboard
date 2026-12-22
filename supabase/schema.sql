-- PulseBoard Supabase Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('Need Help', 'Offering', 'Update')),
  status text not null default 'open' check (status in ('open', 'resolved')),
  title text not null,
  description text not null default '',
  area text not null default 'Community Area',
  author_name text not null default 'Guest Builder',
  created_at timestamptz not null default now()
);

create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_name text not null default 'Guest Builder',
  message text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security with guest-friendly public policies (hackathon demo access)
alter table public.posts enable row level security;
alter table public.replies enable row level security;

create policy "Allow public read posts" on public.posts
  for select using (true);

create policy "Allow public insert posts" on public.posts
  for insert with check (true);

create policy "Allow public update posts" on public.posts
  for update using (true);

create policy "Allow public read replies" on public.replies
  for select using (true);

create policy "Allow public insert replies" on public.replies
  for insert with check (true);

-- Enable Realtime updates
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.replies;

-- Optional Seed Data so the board is immediately useful
insert into public.posts (type, status, title, description, area, author_name)
values
  ('Need Help', 'open', 'Need USB-C Laptop Charger for 2 hours', 'Battery at 8% near Library 3rd floor. Happy to leave my ID while borrowing.', 'Main Library', 'Amina K.'),
  ('Offering', 'open', 'Sharing Physics 101 Exam Summary Notes', 'Clean 4-page mobile PDF covering chapters 1-5 with solved examples.', 'Science Block', 'Tarek M.'),
  ('Update', 'resolved', 'West Gate Shuttle Running 15m Late', 'Roadwork near the main intersection. Next bus arrives around 10:15 AM.', 'West Gate', 'Sadia R.');
