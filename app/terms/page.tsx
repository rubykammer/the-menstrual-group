import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, freeShippingFrom, shippingCost } from "@/lib/shop";
import { proFromLabel } from "@/lib/pro";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPage } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms of use",
  description:
    "The rules for using The Menstrual Group: accounts, the forum, AuntFlo, Pro membership, shop orders, returns and refunds.",
  path: "/terms",
});

const updated = "30 November 2026";

function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-12 scroll-mt-24">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <div className="mt-3 space-y-3 text-lg">{children}</div>
    </section>
  );
}

const list = "list-disc space-y-3 pl-6";

function Email() {
  return (
    <a href={`mailto:${site.contactEmail}`} className="font-bold text-primary-strong underline">
      {site.contactEmail}
    </a>
  );
}

export default function TermsPage() {
  return (
    <div className="page-width pt-12 sm:pt-16">
      <JsonLd
        data={webPage({
          type: "WebPage",
          name: "Terms of use",
          description: String(metadata.description),
          path: "/terms",
          trail: [{ name: "Terms of use", path: "/terms" }],
        })}
      />
      <div className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">Terms of use</h1>
        <p className="mt-5 text-lg sm:text-xl">
          The plain-English rules for using {site.name}, joining Pro and buying
          from the shop. By using the site you agree to them.
        </p>
        <p className="mt-3 text-sm text-muted">Last updated {updated}</p>

        <nav aria-label="On this page" className="mt-8 rounded-card bg-surface p-6 shadow-soft">
          <h2 className="font-sans text-sm font-extrabold tracking-wide uppercase">
            On this page
          </h2>
          <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {[
              ["#advice", "Not medical advice"],
              ["#accounts", "Your account"],
              ["#forum", "The forum"],
              ["#auntflo", "AuntFlo and AI helpers"],
              ["#pro", "Pro membership"],
              ["#shop", "Shop orders and returns"],
              ["#content", "Our content"],
              ["#liability", "Our responsibility to you"],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="footer-link">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Section title="Who we are">
          <p>
            {site.name} is run from the UK by Ruby
            (&ldquo;we&rdquo;, &ldquo;us&rdquo;). You can reach us any time at{" "}
            <Email />.
          </p>
        </Section>

        <Section id="advice" title="Not medical advice">
          <p>
            Everything here, including articles, quizzes, Pro sessions,
            AuntFlo&apos;s replies and forum posts, is general education. It
            isn&apos;t a diagnosis or a substitute for a doctor, nurse or
            pharmacist who knows you. If you&apos;re worried about your health,
            talk to a healthcare professional. In an emergency, call your local
            emergency number.
          </p>
          <p>
            Pro movement sessions are gentle, but listen to your body: stop if
            something hurts, and check with a professional first if you&apos;re
            pregnant, injured or have a health condition.
          </p>
        </Section>

        <Section id="accounts" title="Your account">
          <ul className={list}>
            <li>You sign in with Google, and you must be 13 or older.</li>
            <li>
              Keep your Google account secure: anything done while you&apos;re
              signed in counts as you.
            </li>
            <li>
              You can stop using the site whenever you like. To delete your
              account and everything linked to it, email <Email />. Cancel Pro
              first if you have it.
            </li>
            <li>
              We may suspend or close an account that breaks these rules,
              especially the forum rules below.
            </li>
          </ul>
        </Section>

        <Section id="forum" title="The forum">
          <p>The forum only works if everyone feels safe in it. When you post:</p>
          <ul className={list}>
            <li>Be kind. Everyone&apos;s body and experience is different.</li>
            <li>
              No harassment, hate, sexual content involving anyone under 18,
              spam, advertising, or anything illegal.
            </li>
            <li>
              Share what worked for you, but don&apos;t present it as medical
              advice or push anyone to stop treatment.
            </li>
            <li>
              Don&apos;t post other people&apos;s private details, or your own
              that you wouldn&apos;t want other members to see.
            </li>
          </ul>
          <p>
            What you post stays yours, but you let us show it on the site for
            as long as it&apos;s up. We can remove posts that break these
            rules. You can delete your own posts at any time.
          </p>
        </Section>

        <Section id="auntflo" title="AuntFlo and AI helpers">
          <p>
            AuntFlo and the &ldquo;Help me say it&rdquo; suggestions are
            written by an AI. They can be wrong, out of date or miss something
            important, so check anything that matters with a professional.
            Don&apos;t use them to try to make them say harmful things, and
            please don&apos;t share details that identify you.{" "}
            <Link href="/privacy#auntflo" className="font-bold text-primary-strong underline">
              How AuntFlo handles what you type
            </Link>
            .
          </p>
        </Section>

        <Section id="pro" title="Pro membership">
          <p className="rounded-card bg-honey p-4 text-base">
            Pro and the shop are currently in test mode: no real money is
            taken. These terms describe how they work once payments go live.
          </p>
          <ul className={list}>
            <li>
              Pro costs {proFromLabel}, charged through Stripe when you join
              and then at the start of each month or year until you cancel.
              Prices include VAT where it applies.
            </li>
            <li>
              <strong>Cancel any time</strong> from{" "}
              <Link href="/account" className="font-bold text-primary-strong underline">
                your account
              </Link>
              . You keep Pro until the end of the period you&apos;ve paid for,
              and you won&apos;t be charged again. You can undo a cancellation
              before then.
            </li>
            <li>
              <strong>Changed your mind?</strong> If you email us within 14
              days of first joining, we&apos;ll refund that first payment in
              full. After that, payments for a period that has started
              aren&apos;t refunded, unless something was our fault.
            </li>
            <li>
              If we change the price, we&apos;ll email you at least 30 days
              before it affects you, so you can cancel first.
            </li>
            <li>
              If we ever close Pro, we&apos;ll refund the unused part of your
              current period.
            </li>
            <li>
              Pro is for you: please don&apos;t share your account or copy the
              sessions elsewhere.
            </li>
          </ul>
        </Section>

        <Section id="shop" title="Shop orders and returns">
          <ul className={list}>
            <li>
              We deliver to UK addresses only. Delivery is{" "}
              {formatPrice(shippingCost)}, or free on orders over{" "}
              {formatPrice(freeShippingFrom)}. We aim to dispatch within 2
              working days and will tell you if something&apos;s delayed.
            </li>
            <li>
              Our contract with you starts when we email to confirm your order.
              If we can&apos;t supply something, we&apos;ll tell you and refund
              you in full.
            </li>
            <li>
              <strong>Returns:</strong> you can cancel your order and send items
              back within 14 days of receiving them, for a full refund of the
              items and standard delivery. For hygiene reasons this only applies
              to items still sealed in their packaging: pads, tampons, liners,
              cups, discs and pants can&apos;t be returned once opened, unless
              they&apos;re faulty.
            </li>
            <li>
              To return something, email <Email /> with your order details.
              You pay to send it back unless it&apos;s faulty or we sent the
              wrong thing. We refund to your original payment method within 14
              days of getting the item back.
            </li>
            <li>
              <strong>Faulty or not as described?</strong> Tell us and
              we&apos;ll replace or refund it, including postage. This is on
              top of your legal rights under the Consumer Rights Act 2015.
            </li>
          </ul>
        </Section>

        <Section id="content" title="Our content">
          <p>
            The articles, illustrations, quizzes, Pro sessions and design of
            this site belong to us. You&apos;re welcome to share links and to
            quote short bits with credit, but please don&apos;t copy whole
            pieces, sell them, or use them to train AI models without asking.
          </p>
        </Section>

        <Section id="liability" title="Our responsibility to you">
          <p>
            We work hard to keep the site accurate and running, but we
            can&apos;t promise it will always be available or free of mistakes.
            We aren&apos;t responsible for losses we couldn&apos;t reasonably
            have foreseen, or for sites we link to.
          </p>
          <p>
            Nothing in these terms limits our responsibility where the law
            doesn&apos;t allow it, such as for death or injury caused by our
            negligence, fraud, or your rights as a consumer.
          </p>
        </Section>

        <Section title="Changes and the law">
          <p>
            We may update these terms as the site changes. If a change matters
            for Pro members or open orders, we&apos;ll tell you by email first.
            These terms are governed by the law of England and Wales. If you
            live elsewhere in the UK, you can also bring a claim in your own
            country&apos;s courts.
          </p>
          <p>
            Something wrong, or a complaint? Email <Email /> and we&apos;ll
            reply within 5 working days.
          </p>
        </Section>
      </div>
    </div>
  );
}
