import Link from "next/link";
import { legalLinks, navLinks, site, topics } from "@/lib/site";
import { Logo } from "./Logo";
import { NewsletterSignup } from "./NewsletterSignup";
import { ProBand } from "./ProBand";
import { ThemeToggle } from "./ThemeToggle";

export function SiteFooter() {
  return (
    <>
      <ProBand />
      <footer className="mt-14 bg-honey/60 sm:mt-20">
        {/* The four cycle phases, edge to edge */}
        <div className="phase-stripe rounded-none" aria-hidden="true" />
        <NewsletterSignup />

        {/* Phones: Explore in two columns, then Topics and Legal side by
            side, so the links take a few rows instead of a long list */}
        <div className="page-width grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:gap-y-10 sm:py-12 lg:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 max-w-md lg:col-span-1">
            <Logo />
            <p className="mt-4 text-muted">{site.description}</p>
          </div>

          <nav aria-label="Explore" className="col-span-2 sm:col-span-1">
            <h2 className="font-sans text-sm font-extrabold tracking-wide uppercase">
              Explore
            </h2>
            <ul className="mt-2 grid grid-cols-2 gap-x-6 sm:block">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 grid grid-cols-2 gap-x-6 sm:col-span-1 sm:block sm:space-y-10">
            <nav aria-label="Topics">
              <h2 className="font-sans text-sm font-extrabold tracking-wide uppercase">
                Topics
              </h2>
              <ul className="mt-2">
                {topics.map((topic) => (
                  <li key={topic.slug}>
                    <Link
                      href={`/blog/topic/${topic.slug}`}
                      className="footer-link"
                    >
                      {topic.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Legal">
              <h2 className="font-sans text-sm font-extrabold tracking-wide uppercase">
                Legal
              </h2>
              <ul className="mt-2">
                {legalLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="border-t border-line">
          <div className="page-width py-6 text-sm text-muted">
            <p>
              This site is for general education and isn&apos;t a substitute for
              medical advice. If you&apos;re worried about your health, talk to
              a healthcare professional. In an emergency, call your local
              emergency number.
            </p>
            <div className="mt-3 flex items-center justify-between gap-4">
              <p>
                &copy; {new Date().getFullYear()} {site.name}
              </p>
              {/* Moved here from the header to keep it calm; phones also
                  have it in the menu */}
              <div className="flex items-center gap-1 font-bold text-foreground">
                Theme
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
