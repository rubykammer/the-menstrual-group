import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { FavoriteButton } from "@/components/FavoriteButton";
import { PostArt } from "@/components/PostArt";
import { PostCard } from "@/components/PostCard";
import { ReadingProgress } from "@/components/ReadingProgress";
import { formatDate, getAllPosts, getPost, getRelatedPosts } from "@/lib/posts";
import { getTopic, topicAccents, topicNextSteps } from "@/lib/site";
import { ButtonLink } from "@/components/ButtonLink";
import { absoluteUrl, breadcrumbs, organization, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

// Only published paths exist, so anything else is a real 404
export const dynamicParams = false;

type ArticlePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.date,
    section: getTopic(post.topic)?.label,
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const topic = getTopic(post.topic);
  const path = `/blog/${post.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.date,
          dateModified: post.updated,
          articleSection: topic?.label,
          inLanguage: "en",
          image: absoluteUrl(`${path}/opengraph-image`),
          mainEntityOfPage: absoluteUrl(path),
          author: organization(),
          publisher: organization(),
          citation: post.sources.map((source) => source.url),
        }}
      />
      <JsonLd
        data={breadcrumbs([
          { name: "Blog", path: "/blog" },
          ...(topic
            ? [{ name: topic.label, path: `/blog/topic/${topic.slug}` }]
            : []),
          { name: post.title, path },
        ])}
      />
      <article className="page-width pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm font-bold text-muted">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/blog"
                className="transition-colors duration-200 hover:text-primary-strong"
              >
                Blog
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/blog/topic/${post.topic}`}
                className={`-my-0.5 inline-block rounded-full px-2.5 py-0.5 underline-offset-2 hover:underline ${topicAccents[post.topic].badge}`}
              >
                {topic?.label}
              </Link>
            </li>
          </ol>
        </nav>

        <header className="mt-5 max-w-3xl">
          <h1 className="text-4xl sm:text-5xl">{post.title}</h1>
          <p className="mt-4 text-lg text-muted sm:text-xl">{post.excerpt}</p>
          <p className="mt-4 text-sm font-semibold text-muted">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.updated !== post.date && (
              <>
                <span aria-hidden="true"> · </span>
                Updated{" "}
                <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </>
            )}
            <span aria-hidden="true"> · </span>
            {post.readingMinutes} min read
          </p>
          <FavoriteButton kind="article" slug={post.slug} className="mt-5" />
        </header>

        <div className="mt-8 h-48 overflow-hidden rounded-card sm:h-64 lg:h-80">
          <PostArt slug={post.slug} fit="contain" />
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <nav
            aria-labelledby="toc-heading"
            className="self-start rounded-2xl bg-honey p-5 lg:sticky lg:top-24 lg:order-last"
          >
            <h2 id="toc-heading" className="font-sans text-base font-extrabold">
              In this article
            </h2>
            <ul className="mt-2 space-y-2 text-[0.95rem]">
              {post.headings.map((heading) => (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className="transition-colors duration-200 hover:text-primary-strong hover:underline"
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div id="article-text" className="min-w-0 max-w-[42rem]">
            <ReadingProgress target="article-text" />
            <ArticleBody content={post.content} />

            <aside
              aria-labelledby="next-step-heading"
              className="mt-12 rounded-card bg-mist p-6 sm:p-8"
            >
              <h2 id="next-step-heading" className="text-2xl">
                {topicNextSteps[post.topic].label}
              </h2>
              <p className="mt-2 text-muted">{topicNextSteps[post.topic].text}</p>
              <ButtonLink href={topicNextSteps[post.topic].href} className="mt-5">
                Take a look
              </ButtonLink>
            </aside>

            <footer className="mt-12">
              <div className="phase-stripe mb-6 w-24" aria-hidden="true" />
              <h2 className="font-sans text-base font-extrabold">Sources</h2>
              <ul className="mt-2 space-y-1">
                {post.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      rel="noopener noreferrer"
                      className="text-primary-strong underline underline-offset-2 transition-colors duration-200 hover:text-accent-strong"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted">
                This article is for general education and isn&apos;t medical
                advice. Please talk to a healthcare professional about your own
                health.
              </p>
            </footer>
          </div>
        </div>
      </article>

      <section aria-labelledby="related-heading" className="page-width mt-20">
        <h2 id="related-heading" className="reveal text-3xl">
          Keep reading
        </h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {getRelatedPosts(post).map((related) => (
            <PostCard key={related.slug} post={related} />
          ))}
        </div>
      </section>
    </>
  );
}
