import type { MetadataRoute } from "next";
import { comparisons } from "@/lib/comparisons";
import { getGlossary } from "@/lib/glossary";
import { getAllPosts, getPostsByTopic } from "@/lib/posts";
import { products } from "@/lib/products";
import { quizzes } from "@/lib/quizzes";
import { absoluteUrl } from "@/lib/seo";
import { topics } from "@/lib/site";

/**
 * Every public page, for search engines. Private pages (account, forum,
 * admin, sign-in) are left out and blocked in robots.ts. Pages with their own
 * opengraph-image.tsx list that share image too.
 */
// The glossary comes from Supabase, so rebuild the sitemap daily to pick up new terms
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getAllPosts();
  const glossary = await getGlossary();
  const newest = posts.map((post) => post.updated).sort().at(-1);

  const entry = (
    path: string,
    options: {
      priority: number;
      changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
      lastModified?: string;
      /** False for pages without their own opengraph-image.tsx. */
      image?: boolean;
    },
  ): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    lastModified: options.lastModified,
    changeFrequency: options.changeFrequency,
    priority: options.priority,
    images:
      options.image === false
        ? undefined
        : [absoluteUrl(`${path.replace(/\/$/, "")}/opengraph-image`)],
  });

  return [
    entry("/", {
      priority: 1,
      changeFrequency: "weekly",
      lastModified: newest,
    }),
    entry("/blog", {
      priority: 0.9,
      changeFrequency: "weekly",
      lastModified: newest,
    }),
    ...posts.map((post) =>
      entry(`/blog/${post.slug}`, {
        priority: 0.8,
        changeFrequency: "monthly",
        lastModified: post.updated,
      }),
    ),
    ...topics.map((topic) =>
      entry(`/blog/topic/${topic.slug}`, {
        priority: 0.6,
        changeFrequency: "weekly",
        lastModified: getPostsByTopic(topic.slug)[0]?.date,
      }),
    ),
    entry("/glossary", {
      priority: 0.7,
      changeFrequency: "weekly",
      lastModified: glossary.map((term) => term.updatedAt).sort().at(-1),
    }),
    ...glossary.map((term) =>
      entry(`/glossary/${term.slug}`, {
        priority: 0.6,
        changeFrequency: "monthly",
        lastModified: term.updatedAt,
      }),
    ),
    entry("/products", { priority: 0.8, changeFrequency: "monthly" }),
    ...products.map((product) =>
      entry(`/products/${product.slug}`, {
        priority: 0.7,
        changeFrequency: "monthly",
      }),
    ),
    entry("/best-period-product", {
      priority: 0.8,
      changeFrequency: "monthly",
    }),
    entry("/compare", { priority: 0.7, changeFrequency: "monthly" }),
    ...comparisons.map((comparison) =>
      entry(`/compare/${comparison.slug}`, {
        priority: 0.7,
        changeFrequency: "monthly",
      }),
    ),
    ...["/your-cycle", "/partners", "/dads", "/friends"].map((path) =>
      entry(path, { priority: 0.8, changeFrequency: "monthly" }),
    ),
    entry("/shop", { priority: 0.7, changeFrequency: "monthly" }),
    entry("/pro", { priority: 0.6, changeFrequency: "monthly", image: false }),
    entry("/quiz", { priority: 0.6, changeFrequency: "monthly" }),
    ...quizzes.map((quiz) =>
      entry(`/quiz/${quiz.slug}`, {
        priority: 0.5,
        changeFrequency: "monthly",
      }),
    ),
    entry("/about", { priority: 0.4, changeFrequency: "yearly" }),
    entry("/privacy", { priority: 0.2, changeFrequency: "yearly" }),
    entry("/terms", { priority: 0.2, changeFrequency: "yearly" }),
  ];
}
