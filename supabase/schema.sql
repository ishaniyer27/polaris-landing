create extension if not exists citext;

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  role text not null default 'student' check (role in ('student', 'parent', 'counselor')),
  source text not null default 'direct',
  user_agent text,
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

drop policy if exists "anyone can join waitlist" on public.waitlist;

create policy "anyone can join waitlist"
  on public.waitlist
  for insert
  to anon
  with check (email is not null);

drop policy if exists "authenticated users can read waitlist" on public.waitlist;

create policy "authenticated users can read waitlist"
  on public.waitlist
  for select
  to authenticated
  using (true);
