import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import {
  getGlossary,
  glossaryCategories,
  type GlossaryTerm,
} from "@/lib/glossary";
import { absoluteUrl, pageMetadata, webPage } from "@/lib/seo";
import { site } from "@/lib/site";

// Terms come from Supabase; check for new ones at most once a day
export const revalidate = 86400;

const description =
  "Plain-language definitions of period and cycle words, from ovulation and the luteal phase to PMDD, PCOS and endometriosis.";

export const metadata: Metadata = pageMetadata({
  title: "Period and menstrual cycle glossary",
  description,
  path: "/glossary",
});

export default async function GlossaryPage() {
  const terms = await getGlossary();
  const byCategory = glossaryCategories
    .map((category) => ({
      ...category,
      terms: terms.filter((term) => term.category === category.slug),
    }))
    .filter((category) => category.terms.length > 0);

  return (
    <div className="page-width pt-12 sm:pt-16">
      <JsonLd
        data={webPage({
          type: "CollectionPage",
          name: "Period and menstrual cycle glossary",
          description,
          path: "/glossary",
          trail: [{ name: "Glossary", path: "/glossary" }],
          mainEntity: {
            "@type": "DefinedTermSet",
            "@id": absoluteUrl("/glossary"),
            name: `${site.name} glossary`,
            hasDefinedTerm: terms.map((term) => ({
              "@type": "DefinedTerm",
              name: term.term,
              description: term.shortDefinition,
              url: absoluteUrl(`/glossary/${term.slug}`),
            })),
          },
        })}
      />
      <header className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">Glossary</h1>
        <p className="mt-4 text-lg text-muted">
          The words doctors, apps and articles use about periods and cycles,
          explained plainly. Each one links to a fuller guide where we have
          one.
        </p>
      </header>

      {terms.length === 0 ? (
        <p className="mt-10 text-lg">
          The glossary is on its way. In the meantime, try{" "}
          <Link href="/blog" className="text-primary-strong underline">
            the blog
          </Link>
          .
        </p>
      ) : (
        <>
          <nav aria-label="Glossary sections" className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {byCategory.map((category) => (
                <li key={category.slug}>
                  <a
                    href={`#${category.slug}`}
                    className="inline-flex rounded-full border-2 border-line bg-surface px-4 py-2 font-bold transition-colors duration-200 hover:border-primary"
                  >
                    {category.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {byCategory.map((category) => (
            <section
              key={category.slug}
              id={category.slug}
              aria-labelledby={`${category.slug}-heading`}
              className="mt-12 scroll-mt-24"
            >
              <h2 id={`${category.slug}-heading`} className="text-3xl">
                {category.label}
              </h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {category.terms.map((term) => (
                  <TermCard key={term.slug} term={term} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function TermCard({ term }: { term: GlossaryTerm }) {
  return (
    <li>
      <Link
        href={`/glossary/${term.slug}`}
        className="reveal block h-full rounded-card bg-surface p-5 shadow-soft transition-colors duration-200 hover:text-primary-strong"
      >
        <span className="font-extrabold">{term.term}</span>
        <span className="mt-1 block text-[0.95rem] text-muted">
          {term.shortDefinition}
        </span>
      </Link>
    </li>
  );
}
