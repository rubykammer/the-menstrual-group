import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductArt } from "@/components/illustrations/products";
import { Faqs } from "@/components/Faqs";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { SourceList } from "@/components/SourceList";
import { comparisons, getComparison } from "@/lib/comparisons";
import { getProduct } from "@/lib/products";
import { breadcrumbs, pageMetadata } from "@/lib/seo";

// Only listed comparisons exist, so anything else is a real 404.
export const dynamicParams = false;

type ComparePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return comparisons.map((comparison) => ({ slug: comparison.slug }));
}

export async function generateMetadata({
  params,
}: ComparePageProps): Promise<Metadata> {
  const comparison = getComparison((await params).slug);
  if (!comparison) return {};
  return pageMetadata({
    title: comparison.seoTitle,
    description: comparison.seoDescription,
    path: `/compare/${comparison.slug}`,
    type: "article",
  });
}

function ChooseList({ heading, items }: { heading: string; items: string[] }) {
  return (
    <section className="reveal rounded-card bg-surface p-6 shadow-soft sm:p-8">
      <h3 className="text-xl sm:text-2xl">{heading}</h3>
      <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 marker:text-primary-strong">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default async function ComparePage({ params }: ComparePageProps) {
  const comparison = getComparison((await params).slug);
  if (!comparison) notFound();
  const a = getProduct(comparison.a);
  const b = getProduct(comparison.b);
  if (!a || !b) notFound();

  const others = comparisons.filter((other) => other.slug !== comparison.slug);

  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: "Compare", path: "/compare" },
          { name: comparison.title, path: `/compare/${comparison.slug}` },
        ])}
      />
      <article className="page-width pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm font-bold text-muted">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/compare"
                className="transition-colors duration-200 hover:text-primary-strong"
              >
                Compare
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{comparison.title}</li>
          </ol>
        </nav>

        <header className="mt-6 grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl sm:text-6xl">{comparison.title}</h1>
            <p className="mt-4 text-lg sm:text-xl">{comparison.intro}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[a, b].map((product) => (
              <figure key={product.slug}>
                <div className="aspect-square overflow-hidden rounded-card">
                  <ProductArt slug={product.slug} fit="contain" />
                </div>
                <figcaption className="mt-2 text-center font-extrabold">
                  {product.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </header>

        <section
          aria-labelledby="short-heading"
          className="mt-10 max-w-3xl rounded-card bg-peach p-6 sm:p-8"
        >
          <h2 id="short-heading" className="text-2xl sm:text-3xl">
            The short answer
          </h2>
          <p className="mt-3 text-lg">{comparison.shortAnswer}</p>
        </section>

        <section aria-labelledby="side-heading" className="mt-12">
          <h2 id="side-heading" className="reveal text-2xl sm:text-3xl">
            Side by side
          </h2>
          <div className="reveal mt-6 overflow-x-auto rounded-card bg-surface shadow-soft">
            <table className="w-full min-w-[36rem] text-left">
              <thead className="border-b border-line text-sm text-muted">
                <tr>
                  <td className="px-5 py-3" />
                  <th scope="col" className="px-5 py-3 font-extrabold">
                    {a.name}
                  </th>
                  <th scope="col" className="px-5 py-3 font-extrabold">
                    {b.name}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {comparison.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-5 py-3 font-bold">
                      {row.label}
                    </th>
                    <td className="px-5 py-3">{row.a}</td>
                    <td className="px-5 py-3">{row.b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="choose-heading" className="mt-12">
          <h2 id="choose-heading" className="reveal text-2xl sm:text-3xl">
            Which might suit you?
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <ChooseList
              heading={`${a.name}, if…`}
              items={comparison.chooseA}
            />
            <ChooseList
              heading={`${b.name}, if…`}
              items={comparison.chooseB}
            />
          </div>
        </section>

        <div className="mt-12 max-w-3xl">
          {comparison.sections.map((section) => (
            <section key={section.heading} className="reveal mt-10 first:mt-0">
              <h2 className="text-2xl sm:text-3xl">{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-lg">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <Faqs faqs={comparison.faqs} />

          <div className="reveal mt-12 rounded-card bg-surface p-6 shadow-soft sm:p-8">
            <h2 className="text-xl sm:text-2xl">Still not sure?</h2>
            <p className="mt-2">
              See which products tend to suit first periods, heavy flow,
              swimming, sleep and more.
            </p>
            <Link
              href="/best-period-product"
              className="mt-4 inline-block font-extrabold text-primary-strong underline"
            >
              Find the best period product for you
            </Link>
          </div>

          <SourceList sources={comparison.sources} />
        </div>
      </article>

      <section
        aria-labelledby="guides-heading"
        className="page-width mt-16"
      >
        <h2 id="guides-heading" className="reveal text-3xl sm:text-4xl">
          The full guides
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[a, b].map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="more-heading"
        className="page-width mt-16 mb-16"
      >
        <h2 id="more-heading" className="reveal text-3xl sm:text-4xl">
          More comparisons
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {others.map((other) => (
            <li key={other.slug}>
              <Link
                href={`/compare/${other.slug}`}
                className="reveal block h-full rounded-card bg-surface p-5 font-extrabold shadow-soft transition-colors duration-200 hover:text-primary-strong"
              >
                {other.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
