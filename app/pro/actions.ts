"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ensureUserRow } from "@/lib/roles";
import {
  getMembership,
  membershipIsPaid,
  getProPlan,
  proCurrency,
  saveSubscription,
  setCancelAtPeriodEnd,
} from "@/lib/pro";
import { stripeRequest, stripeTestKey, type CheckoutSession } from "@/lib/stripe";

/**
 * Subscribing, cancelling and resuming Pro. Like the shop, this only ever
 * talks to Stripe in test mode (lib/stripe.ts refuses live keys), so only
 * Stripe's test cards work and no real money moves.
 */

async function origin() {
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "localhost:3000";
  const protocol =
    list.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}

export async function startSubscription(formData: FormData) {
  const plan = getProPlan(formData.get("plan"));
  if (!plan) redirect("/pro#plans");
  const session = await requireUser(`/pro?plan=${plan.id}#plans`);
  if (!session.email) redirect("/pro?error=google");
  if (!stripeTestKey()) redirect("/pro?error=setup");

  const membership = await getMembership(session.email);
  if (membershipIsPaid(membership)) redirect("/pro/library");
  await ensureUserRow(session.email);

  const base = await origin();
  const form = new URLSearchParams({
    mode: "subscription",
    success_url: `${base}/pro/welcome?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/pro#plans`,
    client_reference_id: session.email,
    "metadata[email]": session.email,
    "subscription_data[metadata][email]": session.email,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": proCurrency,
    "line_items[0][price_data][unit_amount]": String(plan.amount),
    "line_items[0][price_data][recurring][interval]": plan.interval,
    "line_items[0][price_data][product_data][name]": `The Menstrual Group Pro (${plan.name.toLowerCase()})`,
    "line_items[0][price_data][product_data][description]":
      "Movement sessions and deeper advice for every phase of your cycle",
  });
  // Reuse their Stripe customer if they've subscribed before
  if (membership?.customerId) form.set("customer", membership.customerId);
  else form.set("customer_email", session.email);

  const checkout = await stripeRequest<CheckoutSession>("checkout/sessions", {
    method: "POST",
    body: form,
  });
  if (!checkout?.url) redirect("/pro?error=stripe");
  redirect(checkout.url);
}

async function changeCancellation(cancel: boolean) {
  const session = await requireUser("/account");
  if (!session.email) return;
  const membership = await getMembership(session.email);
  if (!membership?.subscriptionId) return;
  const subscription = await setCancelAtPeriodEnd(membership.subscriptionId, cancel);
  if (subscription) await saveSubscription(subscription, session.email);
  revalidatePath("/account");
}

/** Pro stays until the end of the month or year they've paid for, then stops. */
export async function cancelSubscription() {
  await changeCancellation(true);
}

export async function resumeSubscription() {
  await changeCancellation(false);
}
