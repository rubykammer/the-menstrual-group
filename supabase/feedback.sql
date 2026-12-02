-- Run once in Supabase: SQL Editor → New query → paste → Run.
-- Feedback sent from the site's feedback button, read in /admin.

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  message text not null check (char_length(message) between 1 and 2000),
  -- 1 = not great, 2 = okay, 3 = love it. Optional.
  rating smallint check (rating between 1 and 3),
  -- The page it was sent from, such as "/blog/pms".
  page text check (char_length(page) <= 300),
  -- Only if they chose to leave one, or were signed in.
  email text check (char_length(email) <= 254),
  status text not null default 'new' check (status in ('new', 'done')),
  created_at timestamptz not null default now()
);

create index if not exists feedback_created_at_idx
  on public.feedback (created_at desc);

-- No policies: only the site's server, with the secret key, can read or
-- write it. You can still see every row in the dashboard's Table Editor.
alter table public.feedback enable row level security;

notify pgrst, 'reload schema';
