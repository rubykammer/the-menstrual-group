import type { Metadata } from "next";
import { ButtonLink } from "@/components/ButtonLink";
import { getSession } from "@/lib/auth";
import { phases } from "@/lib/cycle";
import { proAccess, proIsSetUp, proPrice } from "@/lib/pro";
import { pageMetadata } from "@/lib/seo";
import { startSubscription } from "./actions";

export const metadata: Metadata = pageMetadata({
  title: "Pro: move and feel better through your cycle",
  description:
    "Follow-along movement sessions and deeper, practical advice for every phase of your cycle.",
  path: "/pro",
});

const perks = [
  {
    title: "Movement for every phase",
    text: "Four follow-along sessions, from a floor flow for cramps to energetic cardio for your peak days. Each takes about 8 minutes, and you don't need any kit.",
  },
  {
    title: "Deeper advice",
    text: "What to eat, how to sleep, and what to try for your mood in each phase, with clear signs for when to see a doctor.",
  },
  {
    title: "Something to try each cycle",
    text: "One small, practical thing per phase that helps you learn your own pattern over time.",
  },
];

const errors: Record<string, string> = {
  setup: "Subscriptions aren't set up on this site yet.",
  stripe: "We couldn't reach the payment page. Please try again.",
  google: "Sign in with Google to subscribe. The admin password isn't tied to anyone.",
};

export default async function ProPage({ searchParams }: PageProps<"/pro">) {
  const session = await getSession();
  const access = await proAccess(session);
  const hasPro = access.kind !== "none";
  const { error } = await searchParams;
  const message = typeof error === "string" ? errors[error] : undefined;

  return (
    <>
      <header className="page-width pt-12 sm:pt-16">
        <p className="inline-block rounded-full bg-peach px-3 py-1 font-extrabold text-primary-strong">
          Pro
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl sm:text-6xl">
          Feel better in <span className="text-primary">every phase</span>.
        </h1>
        <p className="mt-5 max-w-2xl text-lg sm:text-xl">
          Pro adds movement sessions and deeper advice made for each part of
          your cycle, so you know what will help on the day you&apos;re having.
        </p>
        <div className="phase-stripe mt-8 max-w-xs" aria-hidden="true" />
      </header>

      <section aria-labelledby="perks-heading" className="page-width mt-14">
        <h2 id="perks-heading" className="sr-only">
          What you get
        </h2>
        <ul className="grid gap-6 md:grid-cols-3">
          {perks.map((perk, number) => {
            const phase = phases[number % phases.length];
            return (
              <li
                key={perk.title}
                className="reveal rounded-card p-6"
                style={{ backgroundColor: phase.tint }}
              >
                <span
                  className="block size-4 rounded-full"
                  style={{ backgroundColor: phase.color }}
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-2xl">{perk.title}</h3>
                <p className="mt-2">{perk.text}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section
        aria-labelledby="join-heading"
        className="page-width mt-14 mb-16 max-w-xl text-center"
      >
        <div className="rounded-card bg-surface p-8 shadow-soft">
          <h2 id="join-heading" className="text-3xl">
            {hasPro ? "You have Pro" : proPrice.label}
          </h2>
          {message && (
            <p role="alert" className="mt-4 rounded-card bg-mist p-4">
              {message}
            </p>
          )}
          {hasPro ? (
            <>
              <p className="mt-3">Everything is unlocked. Enjoy it.</p>
              <ButtonLink href="/pro/library" className="mt-6">
                Open your library
              </ButtonLink>
            </>
          ) : !proIsSetUp() ? (
            <p className="mt-3">Subscriptions aren&apos;t open yet. Check back soon.</p>
          ) : (
            <>
              <p className="mt-3">Cancel any time from your account.</p>
              <form action={startSubscription} className="mt-6">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-full bg-primary-strong px-8 py-3 font-extrabold text-on-primary transition-all duration-200 hover:bg-primary-hover motion-safe:hover:-translate-y-0.5"
                >
                  {session ? "Subscribe to Pro" : "Sign in to subscribe"}
                </button>
              </form>
              <p className="mt-4 text-sm text-muted">
                This is a demo in Stripe test mode: no real money is taken. Pay
                with the test card 4242 4242 4242 4242, any future date and any
                CVC.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
