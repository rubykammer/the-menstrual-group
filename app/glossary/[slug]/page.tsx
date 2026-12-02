import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { SourceList } from "@/components/SourceList";
import {
  getCategoryLabel,
  getGlossary,
  getGlossaryTerm,
} from "@/lib/glossary";
import { getPost } from "@/lib/posts";
import { absoluteUrl, pageMetadata, webPage } from "@/lib/seo";

// Built for every term at deploy time, and rebuilt at most once a day. A term
// added in Supabase after the deploy is built the first time someone visits.
export const revalidate = 86400;

type TermPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getGlossary()).map((term) => ({ slug: term.slug }));
}

export async function generateMetadata({
  params,
}: TermPageProps): Promise<Metadata> {
  const term = await getGlossaryTerm((await params).slug);
  if (!term) return {};
  return pageMetadata({
    title: `What is ${term.term}? Meaning and definition`,
    description: term.shortDefinition,
    path: `/glossary/${term.slug}`,
    shareTitle: `What is ${term.term}?`,
  });
}

export default async function TermPage({ params }: TermPageProps) {
  const term = await getGlossaryTerm((await params).slug);
  if (!term) notFound();

  const path = `/glossary/${term.slug}`;
  const all = await getGlossary();
  const related = term.relatedTerms
    .map((slug) => all.find((other) => other.slug === slug))
    .filter((other) => other !== undefined);
  const post = term.relatedPost ? getPost(term.relatedPost) : undefined;

  return (
    <article className="page-width pt-8 sm:pt-12">
      <JsonLd
        data={webPage({
          type: "ItemPage",
          name: `What is ${term.term}?`,
          description: term.shortDefinition,
          path,
          trail: [
            { name: "Glossary", path: "/glossary" },
            { name: term.term, path },
          ],
          mainEntity: {
            "@type": "DefinedTerm",
            "@id": absoluteUrl(path),
            name: term.term,
            ...(term.alsoCalled ? { alternateName: term.alsoCalled } : {}),
            description: term.shortDefinition,
            url: absoluteUrl(path),
            inDefinedTermSet: absoluteUrl("/glossary"),
          },
          extra: {
            dateModified: term.updatedAt,
            citation: term.sources.map((source) => source.url),
          },
        })}
      />
      <nav aria-label="Breadcrumb" className="text-sm font-bold text-muted">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link
              href="/glossary"
              className="transition-colors duration-200 hover:text-primary-strong"
            >
              Glossary
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/glossary#${term.category}`}
              className="transition-colors duration-200 hover:text-primary-strong"
            >
              {getCategoryLabel(term.category)}
            </Link>
          </li>
        </ol>
      </nav>

      <div className="mt-5 max-w-[42rem]">
        <h1 className="text-4xl sm:text-5xl">{term.term}</h1>
        {term.alsoCalled && (
          <p className="mt-3 font-semibold text-muted">
            Also called: {term.alsoCalled}
          </p>
        )}
        <p className="mt-6 rounded-2xl bg-honey p-5 text-lg sm:text-xl">
          {term.shortDefinition}
        </p>

        <div className="mt-8">
          <ArticleBody content={term.body} />
        </div>

        {post && (
          <aside
            aria-labelledby="go-deeper-heading"
            className="mt-12 rounded-card bg-mist p-6 sm:p-8"
          >
            <h2 id="go-deeper-heading" className="text-2xl">
              Go deeper: {post.title}
            </h2>
            <p className="mt-2 text-muted">{post.excerpt}</p>
            <ButtonLink href={`/blog/${post.slug}`} className="mt-5">
              Read the article
            </ButtonLink>
          </aside>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related-terms-heading" className="mt-12">
            <h2 id="related-terms-heading" className="text-xl">
              Related terms
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {related.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={`/glossary/${other.slug}`}
                    className="inline-flex rounded-full border-2 border-line bg-surface px-4 py-2 font-bold transition-colors duration-200 hover:border-primary"
                  >
                    {other.term}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <SourceList sources={term.sources} />
      </div>
    </article>
  );
}
