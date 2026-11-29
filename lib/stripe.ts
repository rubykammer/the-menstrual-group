/**
 * Stripe, in test mode only. With STRIPE_SECRET_KEY set to a test key
 * (sk_test_...), the shop's checkout goes to Stripe Checkout, where only
 * Stripe's test cards work. Live keys are ignored, so no real money can move.
 */
export function stripeTestKey() {
  const key = process.env.STRIPE_SECRET_KEY;
  return key?.startsWith("sk_test_") ? key : null;
}

export async function stripeRequest<T>(
  path: string,
  options: { method?: "GET" | "POST"; body?: URLSearchParams } = {},
): Promise<T | null> {
  const key = stripeTestKey();
  if (!key) return null;
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      ...(options.body && { "Content-Type": "application/x-www-form-urlencoded" }),
    },
    body: options.body,
    cache: "no-store",
  });
  if (!response.ok) {
    console.error("Stripe request failed", path, response.status, await response.text());
    return null;
  }
  return (await response.json()) as T;
}

export type CheckoutSession = {
  id: string;
  url?: string | null;
  payment_status: "paid" | "unpaid" | "no_payment_required";
};

/** The paid session behind /shop/success?session_id=..., or null. */
export async function getPaidSession(id: string) {
  if (!/^cs_test_[A-Za-z0-9]+$/.test(id)) return null;
  const session = await stripeRequest<CheckoutSession>(`checkout/sessions/${id}`);
  return session?.payment_status === "paid" ? session : null;
}

/** A short, friendly order reference made from Stripe's session id. */
export function orderReference(sessionId: string) {
  return `TMG-${sessionId.slice(-6).toUpperCase()}`;
}
