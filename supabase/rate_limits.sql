-- Run once in Supabase: SQL Editor → New query → paste → Run.
-- Rate limits for the AI helpers (AuntFlo and "Help me say it"), shared by
-- every copy of the site's server so the limits hold on Vercel too.
-- Visitors are stored only as a keyed hash of their IP address, never the
-- address itself, and rows are deleted a day after their window ends.

create table if not exists public.ai_rate_limits (
  -- Such as "auntflo:<hashed ip>" or "ai:all" for the site-wide daily cap.
  key text not null check (char_length(key) <= 200),
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);

-- Only the site's server, with the secret key, can read or write it.
alter table public.ai_rate_limits enable row level security;

-- Counts one request against `p_key` in the current fixed window of
-- `p_window_seconds` and returns the number of requests in that window,
-- this one included. Atomic, so simultaneous requests can't slip through.
create or replace function public.hit_rate_limit(p_key text, p_window_seconds integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  bucket timestamptz := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );
  total integer;
begin
  insert into public.ai_rate_limits as r (key, window_start, hits)
  values (p_key, bucket, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning r.hits into total;

  -- Tidy up now and then rather than on every request.
  if random() < 0.01 then
    delete from public.ai_rate_limits
    where window_start < now() - interval '2 days';
  end if;

  return total;
end;
$$;

revoke all on function public.hit_rate_limit(text, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer) to service_role;

notify pgrst, 'reload schema';
