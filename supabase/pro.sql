-- Run once in Supabase: SQL Editor → New query → paste → Run.
-- Pro membership. Each member's Stripe subscription, copied onto their users
-- row when they subscribe, when they cancel from /account, and whenever
-- Stripe tells /api/stripe/webhook it changed. Run users.sql first.

alter table public.users
  add column if not exists stripe_customer_id text,
  add column if not exists stripe_subscription_id text,
  -- Stripe's subscription status: active, trialing, past_due, canceled, ...
  add column if not exists pro_status text,
  -- When the paid-for period ends. Pro lasts until then.
  add column if not exists pro_period_end timestamptz,
  -- True once they've cancelled: Pro stays until pro_period_end, then stops.
  add column if not exists pro_cancel_at_period_end boolean not null default false;

create index if not exists users_stripe_subscription_id_idx
  on public.users (stripe_subscription_id);
