import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { saveSubscription, type StripeSubscription } from "@/lib/pro";
import { safeEqual } from "@/lib/session";

/**
 * Stripe calls this when a Pro subscription renews, fails to renew, or is
 * cancelled outside the site (for example from the Stripe dashboard). Add it
 * in Stripe → Developers → Webhooks as https://<your site>/api/stripe/webhook
 * with the customer.subscription.* events, and put its signing secret in
 * STRIPE_WEBHOOK_SECRET. Without the secret every call is refused.
 */

const toleranceSeconds = 300;

function verified(body: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = header.split(",").map((part) => part.split("="));
  const timestamp = parts.find(([key]) => key === "t")?.[1];
  const signatures = parts.filter(([key]) => key === "v1").map(([, value]) => value);
  if (!timestamp || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > toleranceSeconds) return false;
  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
  return signatures.some((signature) => safeEqual(signature, expected));
}

type StripeEvent = {
  type: string;
  livemode: boolean;
  data: { object: StripeSubscription };
};

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new NextResponse("Webhook not set up", { status: 503 });

  const body = await request.text();
  if (!verified(body, request.headers.get("stripe-signature"), secret)) {
    return new NextResponse("Bad signature", { status: 400 });
  }

  const event = JSON.parse(body) as StripeEvent;
  // Test mode only, like the rest of the site's Stripe code
  if (event.livemode) return NextResponse.json({ ignored: true });

  if (event.type.startsWith("customer.subscription.")) {
    const saved = await saveSubscription(event.data.object);
    // A 500 makes Stripe retry later
    if (!saved) return new NextResponse("Couldn't save", { status: 500 });
  }
  return NextResponse.json({ received: true });
}
