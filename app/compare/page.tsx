import type { Metadata } from "next";
import Link from "next/link";
import { ProductArt } from "@/components/illustrations/products";
import { comparisons } from "@/lib/comparisons";
import { JsonLd } from "@/components/JsonLd";
import { itemList, pageMetadata, webPage } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Period products head to head",
  description:
    "Menstrual cup vs tampons, cup vs disc, period underwear vs pads and tampons vs pads: honest side-by-side comparisons to help you choose.",
  path: "/compare",
  shareTitle: "Period products head to head: cups, discs, tampons and pads",
});

export default function CompareIndexPage() {
  return (
    <>
      <JsonLd
        data={webPage({
          type: "CollectionPage",
          name: "Period products head to head",
          description: String(metadata.description),
          path: "/compare",
          trail: [{ name: "Compare", path: "/compare" }],
          mainEntity: itemList(comparisons.map((c) => ({ name: c.title, path: `/compare/${c.slug}` }))),
        })}
      />
      <header className="page-width pt-12 sm:pt-16">
        <h1 className="max-w-3xl text-4xl sm:text-6xl">
          Period products, <span className="text-primary">head to head</span>.
        </h1>
        <p className="mt-5 max-w-2xl text-lg sm:text-xl">
          Stuck between two? Here&apos;s how the most common pairs compare on
          comfort, leaks, cost, waste and safety, so you can pick the one that
          fits your day.
        </p>
      </header>

      <section aria-labelledby="pairs-heading" className="page-width mt-12">
        <h2 id="pairs-heading" className="sr-only">
          Comparisons
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {comparisons.map((comparison) => (
            <article
              key={comparison.slug}
              className="reveal group relative flex flex-col overflow-hidden rounded-card bg-surface shadow-soft transition-all duration-300 focus-within:shadow-lg hover:shadow-lg motion-safe:hover:-translate-y-1"
            >
              <div className="grid aspect-[5/2] grid-cols-2">
                {[comparison.a, comparison.b].map((slug) => (
                  <ProductArt key={slug} slug={slug} />
                ))}
              </div>
              <div className="p-6">
                <h3 className="text-xl transition-colors duration-200 group-hover:text-primary-strong sm:text-2xl">
                  <Link
                    href={`/compare/${comparison.slug}`}
                    className="after:absolute after:inset-0"
                  >
                    {comparison.title}
                  </Link>
                </h3>
                <p className="mt-3 text-muted">{comparison.intro}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="page-width mt-16 mb-16">
        <div className="reveal rounded-card bg-peach p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl">
            Not sure where to start?
          </h2>
          <p className="mt-3 max-w-2xl text-lg">
            See which products tend to suit first periods, heavy flow,
            swimming, sleep, sensitive skin and smaller budgets.
          </p>
          <Link
            href="/best-period-product"
            className="mt-6 inline-block rounded-full bg-primary-strong px-6 py-3 font-extrabold text-on-primary hover:bg-primary-hover"
          >
            Find the best one for you
          </Link>
          <p className="mt-4 text-sm">
            Or read the{" "}
            <Link href="/products" className="font-bold underline">
              guide to every period product
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
