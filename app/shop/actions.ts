"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isValidEmail } from "@/lib/email";
import {
  cleanLines,
  currency,
  encodeLines,
  priceLines,
  shippingCost,
  type BagLine,
} from "@/lib/shop";

/**
 * Checkout for the demo shop. No real money ever moves:
 *
 * - With STRIPE_SECRET_KEY set to a Stripe *test* key (sk_test_...), visitors
 *   go to a real Stripe Checkout page in test mode, where only Stripe's test
 *   cards work. Live keys are refused, so this can never take a payment.
 * - Without one, visitors go to our own pretend checkout at /shop/checkout,
 *   which only accepts the test card numbers below and stores nothing.
 */

function stripeTestKey() {
  const key = process.env.STRIPE_SECRET_KEY;
  return key?.startsWith("sk_test_") ? key : null;
}

async function origin() {
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "localhost:3000";
  const protocol =
    list.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}

async function stripeCheckoutUrl(key: string, lines: BagLine[]) {
  const { rows, shipping } = priceLines(lines);
  const base = await origin();
  const form = new URLSearchParams({
    mode: "payment",
    success_url: `${base}/shop/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/shop/bag`,
    "shipping_address_collection[allowed_countries][0]": "GB",
    "shipping_options[0][shipping_rate_data][type]": "fixed_amount",
    "shipping_options[0][shipping_rate_data][display_name]":
      shipping === 0 ? "Free delivery" : "Standard delivery",
    "shipping_options[0][shipping_rate_data][fixed_amount][amount]": String(
      shipping === 0 ? 0 : shippingCost,
    ),
    "shipping_options[0][shipping_rate_data][fixed_amount][currency]": currency,
  });
  rows.forEach(({ item, quantity }, index) => {
    const prefix = `line_items[${index}]`;
    form.set(`${prefix}[quantity]`, String(quantity));
    form.set(`${prefix}[price_data][currency]`, currency);
    form.set(`${prefix}[price_data][unit_amount]`, String(item.price));
    form.set(`${prefix}[price_data][product_data][name]`, item.name);
    form.set(`${prefix}[price_data][product_data][description]`, item.size);
  });

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form,
  });
  if (!response.ok) {
    console.error("Stripe checkout failed", response.status, await response.text());
    return null;
  }
  const session = (await response.json()) as { url?: string };
  return session.url ?? null;
}

/** "Buy now" and the bag's checkout button both start here. */
export async function startCheckout(input: BagLine[]) {
  const lines = cleanLines(input);
  if (lines.length === 0) redirect("/shop/bag");

  const key = stripeTestKey();
  if (key) {
    const url = await stripeCheckoutUrl(key, lines);
    if (url) redirect(url);
    // If Stripe is unreachable, fall back to the pretend checkout.
  }
  redirect(`/shop/checkout?items=${encodeURIComponent(encodeLines(lines))}`);
}

export type PayState = {
  status: "idle" | "error";
  message: string;
  field?: string;
  /** What was typed, so the form can refill after React resets it. */
  values?: Record<string, string>;
};

// Stripe's well-known test numbers, so the demo behaves like Stripe test mode.
const testCards: Record<string, string | null> = {
  "4242424242424242": null,
  "5555555555554444": null,
  "4000000000000002": "Your card was declined. Try another card.",
  "4000000000009995": "Your card has insufficient funds. Try another card.",
};

function expiryIsValid(value: string) {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

/** The pretend payment. Nothing here is stored or sent anywhere. */
export async function payDemo(_: PayState, formData: FormData): Promise<PayState> {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const values = Object.fromEntries(
    ["email", "name", "address", "city", "postcode", "card", "expiry", "cvc"].map(
      (name) => [name, text(name)],
    ),
  );
  const fail = (message: string, field?: string): PayState => ({
    status: "error",
    message,
    field,
    values,
  });

  const lines = cleanLines(text("items"));
  if (lines.length === 0) return fail("Your bag is empty.");

  if (!isValidEmail(text("email"))) return fail("Enter a valid email address.", "email");
  if (!text("name")) return fail("Enter the name for delivery.", "name");
  if (!text("address") || !text("city") || !text("postcode")) {
    return fail("Enter your full delivery address.", "address");
  }

  const card = text("card").replace(/[\s-]/g, "");
  if (!(card in testCards)) {
    return fail(
      "This is a demo shop, so only test cards work. Use 4242 4242 4242 4242.",
      "card",
    );
  }
  if (!expiryIsValid(text("expiry"))) {
    return fail("Enter an expiry date in the future, as MM / YY.", "expiry");
  }
  if (!/^\d{3,4}$/.test(text("cvc"))) return fail("Enter the 3-digit security code.", "cvc");

  const declined = testCards[card];
  if (declined) return fail(declined, "card");

  // Feels a little like a real payment
  await new Promise((resolve) => setTimeout(resolve, 900));
  const order = `TMG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  redirect(`/shop/success?order=${order}`);
}
