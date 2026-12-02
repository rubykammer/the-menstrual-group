import type { Metadata } from "next";
import Link from "next/link";
import { CookieChoice } from "@/components/CookieConsent";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPage } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description:
    "What The Menstrual Group collects, why, which cookies the site uses, and how to change your cookie choice.",
  path: "/privacy",
});

const updated = "30 November 2026";

function Email() {
  return (
    <a href={`mailto:${site.contactEmail}`} className="font-bold text-primary-strong underline">
      {site.contactEmail}
    </a>
  );
}

export default function PrivacyPage() {
  return (
    <div className="page-width pt-12 sm:pt-16">
      <JsonLd
        data={webPage({
          type: "WebPage",
          name: "Privacy policy",
          description: String(metadata.description),
          path: "/privacy",
          trail: [{ name: "Privacy policy", path: "/privacy" }],
        })}
      />
      <div className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">Privacy policy</h1>
        <p className="mt-5 text-lg sm:text-xl">
          We collect as little as we can, never sell it, and never use it for
          advertising. Here&apos;s what that looks like in practice.
        </p>
        <p className="mt-3 text-sm text-muted">Last updated {updated}</p>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">Who we are</h2>
          <p className="mt-3 text-lg">
            {site.name} is run from the UK, and we&apos;re responsible for the
            personal data described here. Questions or requests go to{" "}
            <Email />.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">Cookies and local storage</h2>
          <ul className="mt-3 list-disc space-y-3 pl-6 text-lg">
            <li>
              <strong>Cookie choice</strong> (<code>tmg_consent</code>):
              remembers whether you accepted or declined analytics, for a year.
            </li>
            <li>
              <strong>Sign-in</strong> (<code>tmg_admin</code> and{" "}
              <code>tmg_admin_oauth</code>): keep you signed in for up to 30
              days, only if you sign in. They&apos;re needed for your account to
              work, so they don&apos;t depend on your cookie choice.
            </li>
            <li>
              <strong>Shopping bag</strong>: what&apos;s in your bag is kept in
              your browser until you check out or empty it. It never leaves
              your device until you order.
            </li>
            <li>
              <strong>Theme</strong>: if you switch between light and dark mode,
              your browser remembers it. This never leaves your device.
            </li>
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">Analytics</h2>
          <p className="mt-3 text-lg">
            Only if you accept, we use Umami to count page views and a few
            actions (such as finishing a quiz or joining the newsletter), and
            Vercel Speed Insights to measure how fast pages load. They don&apos;t set
            cookies or build a profile of you, and we strip anything after the
            &quot;?&quot; in page addresses before it&apos;s sent. If you
            decline, none of this loads.
          </p>
          <CookieChoice />
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">If you create an account</h2>
          <p className="mt-3 text-lg">
            Signing in with Google gives us your email address. We also keep
            what you choose to add: your display name, bio and photo, saved
            articles and products, quiz results, and forum posts. Forum posts
            and your profile name and photo are visible to other signed-in
            members.
          </p>
        </section>

        <section id="payments" className="mt-12 scroll-mt-24">
          <h2 className="text-2xl sm:text-3xl">Pro and shop payments</h2>
          <p className="mt-3 text-lg">
            Payments are handled by Stripe. You type your card details on
            Stripe&apos;s own page, so we never see or store your card number.
            Stripe tells us whether a payment worked.
          </p>
          <p className="mt-3 text-lg">
            For Pro, we keep your email address, which plan you&apos;re on, and
            when it renews or ends, so we know to unlock the Pro library. For
            shop orders, we keep your name, email, delivery address and what
            you ordered, so we can send it and handle returns. We keep order
            and payment records for six years, as UK tax law requires.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">The newsletter</h2>
          <p className="mt-3 text-lg">
            If you sign up, we store your email address and may pass it to
            Buttondown, the service that sends the newsletter, along with your
            IP address for its spam check. Every email has a link to
            unsubscribe.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">Sending us feedback</h2>
          <p className="mt-3 text-lg">
            If you use the Feedback button, we store your message, the page you
            sent it from, and your email address if you choose to leave one,
            so we can reply. To stop the form being flooded, we count how often
            each visitor sends feedback in the same scrambled way as for
            AuntFlo (see below).
          </p>
        </section>

        <section id="auntflo" className="mt-12">
          <h2 className="text-2xl sm:text-3xl">Chatting with AuntFlo</h2>
          <p className="mt-3 text-lg">
            AuntFlo, our chat helper, and the &ldquo;Help me say it&rdquo;
            suggestions on our pages for partners, dads and friends are powered
            by Gemini, an AI made by Google. What you type is sent to Google so
            it can write a reply. We don&apos;t save what you type or link it to
            your account, and it&apos;s gone when you close the tab. To stop
            the helpers being overused, we count how often each visitor asks,
            using a scrambled code made from your IP address rather than the
            address itself, and delete the counts after two days.
          </p>
          <p className="mt-3 text-lg">
            We use Google&apos;s free service, so Google may keep what you type
            and AuntFlo&apos;s replies and use them to improve its products,
            and its staff may review them. (If you&apos;re in the UK, the EU or
            Switzerland, Google doesn&apos;t use them this way.) Please
            don&apos;t share your name or anything else that identifies you.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">Who else handles your data</h2>
          <p className="mt-3 text-lg">
            The site runs on Vercel, and account, forum, newsletter and feedback data is
            stored with Supabase. Google handles sign-in and writes
            AuntFlo&apos;s replies, and Stripe handles payments. Some of these
            companies store data outside the UK, under the safeguards UK law
            requires. Apart from AuntFlo chats (see above), each
            processes data only to provide its service to us.
          </p>
          <p className="mt-3 text-lg">
            Some Pro pages include YouTube videos. Nothing loads from YouTube
            until you press play. When you do, the video plays in
            YouTube&apos;s privacy-enhanced mode, but YouTube (owned by Google)
            may still set cookies and collect data under its own privacy
            policy.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">Why we&apos;re allowed to use it</h2>
          <ul className="mt-3 list-disc space-y-3 pl-6 text-lg">
            <li>
              <strong>To give you what you asked for</strong>: your account,
              Pro, shop orders and the newsletter.
            </li>
            <li>
              <strong>Your consent</strong>: analytics, which you can turn off
              above at any time.
            </li>
            <li>
              <strong>Keeping the site safe</strong>: sign-in cookies, limits on
              AuntFlo, and removing harmful forum posts.
            </li>
            <li>
              <strong>The law</strong>: keeping order and payment records.
            </li>
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">How long we keep it</h2>
          <p className="mt-3 text-lg">
            Your account, saved items, quiz results and forum posts stay until
            you delete them or ask us to delete your account. Newsletter
            addresses go when you unsubscribe. We keep feedback only while it&apos;s
            useful, and delete it whenever you ask. Order and payment records are
            kept for six years, then deleted.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl sm:text-3xl">Your rights</h2>
          <p className="mt-3 text-lg">
            You can ask to see, correct or delete the information we hold about
            you, ask us to stop using it, or ask for a copy to take elsewhere.
            Email <Email /> and we&apos;ll reply within a month. You can
            change your cookie choice above whenever you like.
          </p>
          <p className="mt-3 text-lg">
            If you&apos;re unhappy with how we&apos;ve handled your data,
            please tell us first. You can also complain to the Information
            Commissioner&apos;s Office at{" "}
            <a href="https://ico.org.uk/make-a-complaint/" className="font-bold text-primary-strong underline">
              ico.org.uk
            </a>
            .
          </p>
          <p className="mt-3 text-lg">
            For the rules on using the site, see our{" "}
            <Link href="/terms" className="font-bold text-primary-strong underline">
              terms of use
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
