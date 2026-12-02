"use client";

import { usePathname } from "next/navigation";
import { proFromLabel } from "@/lib/pro";
import { ButtonLink } from "./ButtonLink";
import { useMe } from "./useMe";

// Pages that already sell Pro, or where a pitch would get in the way
const hiddenOn = ["/pro", "/account", "/login", "/admin", "/shop/checkout"];

/**
 * A short pitch for Pro just above the footer, so every page leads to the plans.
 * Paying members don't see it (admins do, so they can check it).
 */
export function ProBand() {
  const pathname = usePathname();
  const me = useMe();
  if (me?.isPro) return null;
  if (
    hiddenOn.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    )
  ) {
    return null;
  }
  // The home page has its own, fuller Pro pitch
  if (pathname === "/") return null;

  return (
    <section aria-labelledby="pro-band-heading" className="page-width mt-20">
      <div className="flex flex-col gap-5 rounded-card bg-surface p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="inline-block rounded-full bg-peach px-3 py-1 text-sm font-extrabold text-primary-strong">
            Pro
          </p>
          <h2 id="pro-band-heading" className="mt-3 text-2xl sm:text-3xl">
            Go further in every phase
          </h2>
          <p className="mt-2 text-muted">
            Movement sessions and deeper guides for each part of the cycle.{" "}
            <span className="font-bold">{proFromLabel}.</span>
          </p>
        </div>
        <ButtonLink
          href="/pro#plans"
          className="shrink-0 self-start px-8 whitespace-nowrap sm:self-center"
        >
          See plans
        </ButtonLink>
      </div>
    </section>
  );
}
