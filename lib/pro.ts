import { getAdminSupabase } from "./admin";
import { isMissingTable } from "./roles";
import type { Session } from "./session";
import { stripeRequest, stripeTestKey } from "./stripe";

/**
 * Pro membership: a monthly Stripe subscription (test mode only, see
 * lib/stripe.ts) that unlocks /pro/library. Each member's subscription is
 * copied onto their users row (supabase/pro.sql), so checking Pro is one
 * database read, never a call to Stripe.
 */

export type ProPlanId = "monthly" | "yearly";

export type ProPlan = {
  id: ProPlanId;
  name: string;
  amount: number;
  interval: "month" | "year";
  price: string;
  per: string;
  note: string;
};

/** The two ways to pay for Pro. Both unlock exactly the same things. */
export const proPlans: ProPlan[] = [
  {
    id: "monthly",
    name: "Monthly",
    amount: 499,
    interval: "month",
    price: "£4.99",
    per: "a month",
    note: "Try it out. Cancel any time.",
  },
  {
    id: "yearly",
    name: "Yearly",
    amount: 3999,
    interval: "year",
    price: "£39.99",
    per: "a year",
    note: "About £3.33 a month: 4 months free.",
  },
];

export const proCurrency = "gbp";

/** Short price line for teasers and buttons. */
export const proFromLabel = "£4.99 a month or £39.99 a year";

export function getProPlan(id: unknown) {
  return proPlans.find((plan) => plan.id === id);
}

export type Membership = {
  status: string | null;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  subscriptionId: string | null;
  customerId: string | null;
};

export type ProAccess =
  | { kind: "admin" }
  | { kind: "pro"; membership: Membership }
  | { kind: "none"; membership: Membership | null };

/** Stripe statuses that mean the member has paid for now. */
const paidStatuses = new Set(["active", "trialing"]);

// A day's grace, so a renewal Stripe is still processing doesn't lock anyone out.
const graceMs = 24 * 60 * 60 * 1000;

export function proIsSetUp() {
  return Boolean(stripeTestKey() && getAdminSupabase());
}

export async function getMembership(email: string): Promise<Membership | null> {
  const supabase = getAdminSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("users")
    .select(
      "stripe_customer_id, stripe_subscription_id, pro_status, pro_period_end, pro_cancel_at_period_end",
    )
    .eq("email", email.toLowerCase())
    .maybeSingle();
  if (error) {
    // 42703: the columns aren't there yet (supabase/pro.sql hasn't been run)
    if (!isMissingTable(error) && error.code !== "42703") {
      console.error("Looking up Pro membership failed:", error.message);
    }
    return null;
  }
  if (!data) return null;
  return {
    status: data.pro_status,
    periodEnd: data.pro_period_end,
    cancelAtPeriodEnd: Boolean(data.pro_cancel_at_period_end),
    subscriptionId: data.stripe_subscription_id,
    customerId: data.stripe_customer_id,
  };
}

export function membershipIsPaid(membership: Membership | null) {
  if (!membership?.status || !paidStatuses.has(membership.status)) return false;
  if (!membership.periodEnd) return false;
  return new Date(membership.periodEnd).getTime() + graceMs > Date.now();
}

/** Admins always get Pro, so they can check what members see. */
export async function proAccess(session: Session | null): Promise<ProAccess> {
  if (session?.role === "admin") return { kind: "admin" };
  if (!session?.email) return { kind: "none", membership: null };
  const membership = await getMembership(session.email);
  return membershipIsPaid(membership)
    ? { kind: "pro", membership: membership! }
    : { kind: "none", membership };
}

// ---- Stripe subscriptions ----

export type StripeSubscription = {
  id: string;
  status: string;
  customer: string;
  cancel_at_period_end: boolean;
  metadata?: Record<string, string>;
  /** Older API versions keep the period on the subscription... */
  current_period_end?: number;
  /** ...newer ones on each item. */
  items?: { data: { current_period_end?: number }[] };
};

function periodEnd(subscription: StripeSubscription) {
  const seconds =
    subscription.current_period_end ??
    subscription.items?.data[0]?.current_period_end;
  return seconds ? new Date(seconds * 1000).toISOString() : null;
}

/**
 * Copies a Stripe subscription onto the member's users row. Finds the row by
 * the email saved in the subscription's metadata when we created it, or else
 * by the subscription id.
 */
export async function saveSubscription(
  subscription: StripeSubscription,
  email?: string,
) {
  const supabase = getAdminSupabase();
  if (!supabase) return false;
  const fields = {
    stripe_customer_id: subscription.customer,
    stripe_subscription_id: subscription.id,
    pro_status: subscription.status,
    pro_period_end: periodEnd(subscription),
    pro_cancel_at_period_end: subscription.cancel_at_period_end,
  };
  const owner = (email ?? subscription.metadata?.email)?.toLowerCase();
  const { error } = owner
    ? await supabase
        .from("users")
        .upsert({ email: owner, ...fields }, { onConflict: "email" })
    : await supabase
        .from("users")
        .update(fields)
        .eq("stripe_subscription_id", subscription.id);
  if (error) {
    console.error("Saving a Pro subscription failed:", error.message);
    return false;
  }
  return true;
}

export function getSubscription(id: string) {
  if (!/^sub_[A-Za-z0-9]+$/.test(id)) return Promise.resolve(null);
  return stripeRequest<StripeSubscription>(`subscriptions/${id}`);
}

/** Cancel at the end of the paid period (true), or undo that (false). */
export async function setCancelAtPeriodEnd(id: string, cancel: boolean) {
  if (!/^sub_[A-Za-z0-9]+$/.test(id)) return null;
  return stripeRequest<StripeSubscription>(`subscriptions/${id}`, {
    method: "POST",
    body: new URLSearchParams({ cancel_at_period_end: String(cancel) }),
  });
}

type SubscriptionCheckout = {
  id: string;
  status: "open" | "complete" | "expired";
  mode: string;
  metadata?: Record<string, string>;
  subscription: StripeSubscription | string | null;
};

/**
 * The finished subscription checkout behind /pro/welcome?session_id=...,
 * with its subscription, or null if it isn't finished or isn't one of ours.
 */
export async function getCompletedSubscriptionCheckout(id: string) {
  if (!/^cs_test_[A-Za-z0-9]+$/.test(id)) return null;
  const session = await stripeRequest<SubscriptionCheckout>(
    `checkout/sessions/${id}?expand[]=subscription`,
  );
  if (
    session?.status !== "complete" ||
    session.mode !== "subscription" ||
    !session.subscription ||
    typeof session.subscription === "string"
  ) {
    return null;
  }
  return { email: session.metadata?.email ?? null, subscription: session.subscription };
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
