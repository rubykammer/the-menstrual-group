import type { Metadata } from "next";
import Link from "next/link";
import { ProductArt } from "@/components/illustrations/products";
import { Faqs } from "@/components/Faqs";
import { JsonLd } from "@/components/JsonLd";
import { SourceList } from "@/components/SourceList";
import {
  bestProductFaqs,
  bestProductSources,
  comparisons,
  situations,
} from "@/lib/comparisons";
import { getProduct, type Product } from "@/lib/products";
import { breadcrumbs, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "What's the best period product for you?",
  description:
    "The best period product for first periods, heavy flow, swimming, sleep, sensitive skin and saving money: honest picks to help you choose.",
  path: "/best-period-product",
  type: "article",
});

function Pick({ product }: { product: Product }) {
  return (
    <li>
      <Link
        href={`/products/${product.slug}`}
        className="group flex items-center gap-3 rounded-full bg-background py-1 pr-4 pl-1 font-bold transition-colors duration-200 hover:text-primary-strong"
      >
        <span className="size-10 shrink-0 overflow-hidden rounded-full">
          <ProductArt slug={product.slug} />
        </span>
        {product.name}
      </Link>
    </li>
  );
}

export default function BestPeriodProductPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: "Period products", path: "/products" },
          { name: "The best one for you", path: "/best-period-product" },
        ])}
      />
      <article className="page-width pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm font-bold text-muted">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/products"
                className="transition-colors duration-200 hover:text-primary-strong"
              >
                Period products
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">The best one for you</li>
          </ol>
        </nav>

        <header className="mt-6 max-w-3xl">
          <h1 className="text-4xl sm:text-6xl">
            What&apos;s the best period product{" "}
            <span className="text-primary">for you</span>?
          </h1>
          <p className="mt-5 text-lg sm:text-xl">
            There&apos;s no single best period product. There&apos;s the one
            that suits your flow, your body and what you&apos;re doing today,
            and lots of people use two or three. Find your situation below.
          </p>
        </header>

        <nav
          aria-label="Situations"
          className="mt-8 flex max-w-3xl flex-wrap gap-2"
        >
          {situations.map((situation) => (
            <a
              key={situation.id}
              href={`#${situation.id}`}
              className="rounded-full bg-surface px-4 py-2 text-sm font-bold shadow-soft transition-colors duration-200 hover:text-primary-strong"
            >
              {situation.heading}
            </a>
          ))}
        </nav>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {situations.map((situation) => (
            <section
              key={situation.id}
              id={situation.id}
              aria-labelledby={`${situation.id}-heading`}
              className="reveal scroll-mt-24 rounded-card bg-surface p-6 shadow-soft sm:p-8"
            >
              <h2
                id={`${situation.id}-heading`}
                className="text-2xl sm:text-3xl"
              >
                {situation.heading}
              </h2>
              <p className="mt-3">{situation.body}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {situation.picks
                  .map((slug) => getProduct(slug))
                  .filter((product): product is Product => Boolean(product))
                  .map((product) => (
                    <Pick key={product.slug} product={product} />
                  ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-12 max-w-3xl">
          <section
            aria-labelledby="mix-heading"
            className="reveal rounded-card bg-peach p-6 sm:p-8"
          >
            <h2 id="mix-heading" className="text-2xl sm:text-3xl">
              Mix and match
            </h2>
            <p className="mt-3 text-lg">
              Most people end up with a small kit rather than one product: say,
              a cup or tampons for the day, period underwear at night, and
              liners for the last light days. Try one new thing at a time, at
              home, on a day when you&apos;re relaxed.
            </p>
          </section>

          <section aria-labelledby="pairs-heading" className="reveal mt-12">
            <h2 id="pairs-heading" className="text-2xl sm:text-3xl">
              Stuck between two?
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {comparisons.map((comparison) => (
                <li key={comparison.slug}>
                  <Link
                    href={`/compare/${comparison.slug}`}
                    className="block h-full rounded-card bg-surface p-5 font-extrabold shadow-soft transition-colors duration-200 hover:text-primary-strong"
                  >
                    {comparison.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="doctor-heading"
            className="reveal mt-12 rounded-card border-2 border-accent-strong p-6 sm:p-8"
          >
            <h2 id="doctor-heading" className="text-xl sm:text-2xl">
              When it&apos;s not about the product
            </h2>
            <p className="mt-3">
              If you soak through a pad or tampon every hour or two, need to
              use two at once, pass large clots, or your period lasts more than
              a week, no product is the real fix. Talk to a doctor: heavy
              periods are common and treatable.
            </p>
          </section>

          <Faqs faqs={bestProductFaqs} />

          <SourceList sources={bestProductSources} />
        </div>
      </article>
      <div className="mb-16" />
    </>
  );
}
