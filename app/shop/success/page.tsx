import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { getPaidSession, orderReference } from "@/lib/stripe";
import { ClearBag } from "./ClearBag";

export const metadata: Metadata = {
  title: "Thank you for your order",
  robots: { index: false },
};

export default async function SuccessPage({
  searchParams,
}: PageProps<"/shop/success">) {
  const { order, session_id: sessionId } = await searchParams;

  let reference: string | null = null;
  if (typeof sessionId === "string") {
    // Back from Stripe Checkout: only say thank you if Stripe says it's paid
    const session = await getPaidSession(sessionId);
    if (!session) redirect("/shop/bag");
    reference = orderReference(session.id);
  } else if (typeof order === "string" && /^TMG-[A-Z0-9]{6}$/.test(order)) {
    // From the pretend checkout. Only references that look like ours, so the
    // page can't be made to print any text from the address bar.
    reference = order;
  }

  return (
    <div className="page-width pt-16 pb-16 text-center sm:pt-24">
      <ClearBag />
      <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-phase-follicular-tint text-phase-follicular-strong">
        <svg viewBox="0 0 24 24" className="size-10" aria-hidden="true">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h1 className="mt-6 text-4xl sm:text-5xl">Thank you!</h1>
      <p className="mx-auto mt-4 max-w-xl text-lg">
        Your order is confirmed
        {reference && (
          <>
            {" "}
            as <strong>{reference}</strong>
          </>
        )}
        . In a real shop it would be on its way soon.
      </p>
      <p className="mx-auto mt-2 max-w-xl text-muted">
        This was a demo: no money was taken and nothing will arrive.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/shop">Back to the shop</ButtonLink>
        <ButtonLink href="/your-cycle" variant="secondary">
          Explore your cycle
        </ButtonLink>
      </div>
    </div>
  );
}
