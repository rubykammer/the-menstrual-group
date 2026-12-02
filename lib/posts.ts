import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { getTopic, type TopicSlug } from "./site";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const WORDS_PER_MINUTE = 200;

export type Source = { label: string; url: string };
export type Heading = { id: string; text: string };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  /** When the article was last meaningfully revised; the same as date until then. */
  updated: string;
  topic: TopicSlug;
  /** Slugs of hand-picked follow-on reads, shown first under "Keep reading". */
  related: string[];
  sources: Source[];
  content: string;
  headings: Heading[];
  readingMinutes: number;
};

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function isoDate(value: unknown) {
  return new Date(value as string).toISOString().slice(0, 10);
}

function readPost(fileName: string): Post {
  const slug = fileName.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(POSTS_DIR, fileName), "utf8");
  const { data, content } = matter(raw);

  if (!getTopic(data.topic)) {
    throw new Error(`${fileName}: unknown topic "${data.topic}"`);
  }

  const headings = [...content.matchAll(/^## (.+)$/gm)].map(([, text]) => ({
    id: slugify(text),
    text,
  }));

  return {
    slug,
    title: data.title,
    excerpt: data.excerpt,
    // YAML parses bare dates into Date objects
    date: isoDate(data.date),
    updated: isoDate(data.updated ?? data.date),
    topic: data.topic,
    related: data.related ?? [],
    sources: data.sources ?? [],
    content,
    headings,
    readingMinutes: Math.max(
      1,
      Math.round(content.split(/\s+/).length / WORDS_PER_MINUTE),
    ),
  };
}

export function getAllPosts() {
  const posts = fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map(readPost)
    .sort((a, b) => b.date.localeCompare(a.date));

  // A typo in `related` should fail the build, not quietly drop a link
  const slugs = new Set(posts.map((post) => post.slug));
  for (const post of posts) {
    const missing = post.related.find((slug) => !slugs.has(slug));
    if (missing) {
      throw new Error(`${post.slug}.md: related post "${missing}" doesn't exist`);
    }
  }
  return posts;
}

export function getPost(slug: string) {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getPostsByTopic(topic: TopicSlug) {
  return getAllPosts().filter((post) => post.topic === topic);
}

/**
 * Follow-on reads: the article's hand-picked `related` slugs first, then the
 * rest of its topic, then everything else, newest first.
 */
export function getRelatedPosts(post: Post, count = 3) {
  const others = getAllPosts().filter((other) => other.slug !== post.slug);
  const picked = post.related
    .map((slug) => others.find((other) => other.slug === slug))
    .filter((other): other is Post => Boolean(other));
  const rest = others.filter((other) => !picked.includes(other));
  const sameTopic = rest.filter((other) => other.topic === post.topic);
  const elsewhere = rest.filter((other) => other.topic !== post.topic);
  return [...picked, ...sameTopic, ...elsewhere].slice(0, count);
}

/** Markdown without its link addresses and formatting marks. */
export function searchableText(markdown: string) {
  return markdown
    .replace(/\]\([^)]*\)/g, " ")
    .replace(/[#>*_|`[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}
