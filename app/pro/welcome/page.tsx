import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { requireUser } from "@/lib/auth";
import { getCompletedSubscriptionCheckout, saveSubscription } from "@/lib/pro";

export const metadata: Metadata = {
  title: "Welcome to Pro",
  robots: { index: false, follow: false },
};

/**
 * Where Stripe Checkout sends new subscribers. Asks Stripe whether the
 * checkout really finished before saving the subscription, so the address
 * bar alone can never turn anyone into Pro.
 */
export default async function WelcomePage({ searchParams }: PageProps<"/pro/welcome">) {
  const session = await requireUser("/pro");
  const { session_id: sessionId } = await searchParams;
  if (typeof sessionId !== "string") redirect("/pro");

  const checkout = await getCompletedSubscriptionCheckout(sessionId);
  if (!checkout || checkout.email?.toLowerCase() !== session.email?.toLowerCase()) {
    redirect("/pro");
  }
  const saved = await saveSubscription(checkout.subscription, checkout.email!);

  return (
    <div className="page-width pt-16 pb-16 text-center sm:pt-24">
      <div className="phase-stripe mx-auto max-w-xs" aria-hidden="true" />
      <h1 className="mt-8 text-4xl sm:text-5xl">Welcome to Pro</h1>
      <p className="mx-auto mt-4 max-w-xl text-lg">
        {saved
          ? "You're in. Your movement sessions and phase guides are ready whenever you are."
          : "Your payment went through, but we couldn't switch Pro on just yet. Please refresh in a minute."}
      </p>
      <p className="mx-auto mt-2 max-w-xl text-muted">
        This is a demo in Stripe test mode: no real money was taken. You can
        cancel any time from your account.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/pro/library">Open your library</ButtonLink>
        <ButtonLink href="/account" variant="secondary">
          Your account
        </ButtonLink>
      </div>
    </div>
  );
}
