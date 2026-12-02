import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { getSession } from "@/lib/auth";
import { phases } from "@/lib/cycle";
import { getProPlan, proAccess, proIsSetUp, proPlans } from "@/lib/pro";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPage } from "@/lib/seo";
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

const freeFeatures = [
  "Every guide and article",
  "The quizzes, with your results saved",
  "The members' forum",
  "Ask AuntFlo your questions",
];

const proFeatures = [
  "A follow-along movement session for each phase",
  "Deeper advice: food, sleep, mood and pain",
  "Clear signs for when to see a doctor",
  "Something new to try each cycle",
];

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden="true" className="font-extrabold text-primary">
        ✓
      </span>
      <span>{children}</span>
    </li>
  );
}

const errors: Record<string, string> = {
  setup: "Subscriptions aren't set up on this site yet.",
  stripe: "We couldn't reach the payment page. Please try again.",
  google: "Sign in with Google to subscribe. The admin password isn't tied to anyone.",
};

export default async function ProPage({ searchParams }: PageProps<"/pro">) {
  const session = await getSession();
  const access = await proAccess(session);
  // Admins get Pro free but still see the plans, as members would
  const hasPro = access.kind === "pro";
  const { error, plan } = await searchParams;
  const chosenPlan = getProPlan(plan)?.id;
  const message = typeof error === "string" ? errors[error] : undefined;

  return (
    <>
      <JsonLd
        data={webPage({
          type: "WebPage",
          name: "Pro: move and feel better through your cycle",
          description: String(metadata.description),
          path: "/pro",
          trail: [{ name: "Pro", path: "/pro" }],
        })}
      />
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
        {!hasPro && (
          <ButtonLink href="#plans" className="mt-8 px-8 py-4 text-lg">
            See plans
          </ButtonLink>
        )}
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
        id="plans"
        aria-labelledby="plans-heading"
        className="page-width mt-16 mb-16 scroll-mt-24"
      >
        <div className="max-w-2xl">
          <h2 id="plans-heading" className="text-3xl sm:text-4xl">
            {hasPro ? "You have Pro" : "Choose your plan"}
          </h2>
          <p className="mt-3 text-lg">
            {hasPro
              ? "Everything is unlocked. Enjoy it."
              : "Both Pro plans unlock exactly the same things. Pay monthly to try it, or yearly to save."}
          </p>
        </div>
        {access.kind === "admin" && (
          <p className="mt-6 max-w-2xl rounded-card bg-mist p-4">
            You&apos;re an admin, so you already have Pro for free.{" "}
            <Link href="/pro/library" className="font-bold text-primary-strong underline">
              Open the library
            </Link>
          </p>
        )}
        {message && (
          <p role="alert" className="mt-6 max-w-2xl rounded-card bg-mist p-4">
            {message}
          </p>
        )}

        {hasPro ? (
          <ButtonLink href="/pro/library" className="mt-6">
            Open your library
          </ButtonLink>
        ) : (
          <>
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              <li className="flex flex-col rounded-card bg-surface p-6 shadow-soft sm:p-8">
                <h3 className="text-2xl">Free</h3>
                <p className="mt-3">
                  <span className="font-display text-4xl">£0</span>
                </p>
                <p className="mt-1 text-muted">No card needed.</p>
                <ul className="mt-6 flex-1 space-y-2">
                  {freeFeatures.map((feature) => (
                    <Feature key={feature}>{feature}</Feature>
                  ))}
                </ul>
                {session ? (
                  <p className="mt-8 rounded-full bg-mist px-6 py-3 text-center font-extrabold">
                    {access.kind === "admin" ? "Included" : "Your current plan"}
                  </p>
                ) : (
                  <ButtonLink href="/login?next=%2Fpro%23plans" variant="secondary" className="mt-8">
                    Create a free account
                  </ButtonLink>
                )}
              </li>

              {proPlans.map((plan) => {
                const best = plan.id === "yearly";
                const chosen = plan.id === chosenPlan;
                return (
                  <li
                    key={plan.id}
                    className={`relative flex flex-col rounded-card bg-surface p-6 shadow-soft sm:p-8 ${
                      best || chosen ? "ring-4 ring-primary" : ""
                    }`}
                  >
                    {best && (
                      <p className="absolute -top-4 left-6 rounded-full bg-primary-strong px-3 py-1 text-sm font-extrabold text-on-primary">
                        Best value
                      </p>
                    )}
                    <h3 className="text-2xl">Pro {plan.name.toLowerCase()}</h3>
                    <p className="mt-3">
                      <span className="font-display text-4xl">{plan.price}</span>{" "}
                      <span className="font-bold text-muted">{plan.per}</span>
                    </p>
                    <p className="mt-1 font-bold text-primary-strong">{plan.note}</p>
                    <ul className="mt-6 flex-1 space-y-2">
                      <Feature>Everything in Free</Feature>
                      {proFeatures.map((feature) => (
                        <Feature key={feature}>{feature}</Feature>
                      ))}
                    </ul>
                    {proIsSetUp() ? (
                      <form action={startSubscription} className="mt-8">
                        <input type="hidden" name="plan" value={plan.id} />
                        <button
                          type="submit"
                          className={`w-full rounded-full px-6 py-3 font-extrabold transition-all duration-200 motion-safe:hover:-translate-y-0.5 ${
                            best
                              ? "bg-primary-strong text-on-primary hover:bg-primary-hover"
                              : "border-2 border-primary-strong text-primary-strong hover:bg-primary-strong hover:text-on-primary"
                          }`}
                        >
                          {session ? `Choose ${plan.name.toLowerCase()}` : "Sign in to choose"}
                        </button>
                      </form>
                    ) : (
                      <p className="mt-8 text-muted">Subscriptions aren&apos;t open yet.</p>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 max-w-2xl text-sm text-muted">
              This is a demo in Stripe test mode: no real money is taken. Pay
              with the test card 4242 4242 4242 4242, any future date and any
              CVC. Cancel any time from your account; Pro stays until the end
              of the period you&apos;ve paid for. See the{" "}
              <Link href="/terms#pro" className="font-bold underline">
                Pro terms
              </Link>
              .
            </p>
          </>
        )}
      </section>
    </>
  );
}
