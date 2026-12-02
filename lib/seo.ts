import type { Metadata } from "next";
import { site } from "./site";

/**
 * Metadata for a public page: title, description, canonical link, and the
 * Open Graph and X (Twitter) cards. The share image comes from the nearest
 * opengraph-image.tsx file, which Next.js adds on its own.
 *
 * Next.js replaces, rather than merges, a parent's openGraph and twitter
 * objects, so every page sets the full set here.
 */
export function pageMetadata({
  title,
  description,
  path,
  shareTitle,
  type = "website",
  publishedTime,
  section,
}: {
  /** Shown in the browser tab and search results, before " | The Menstrual Group". */
  title: string;
  /** For search results and share cards. Aim for 110 to 160 characters. */
  description: string;
  /** The page's own path, such as "/blog". */
  path: string;
  /** A longer or friendlier title for share cards, if different. */
  shareTitle?: string;
  type?: "website" | "article";
  publishedTime?: string;
  section?: string;
}): Metadata {
  const cardTitle = shareTitle ?? title;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: cardTitle,
      description,
      url: path,
      siteName: site.name,
      locale: "en_US",
      type,
      ...(type === "article"
        ? { publishedTime, section, authors: [site.name] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: cardTitle,
      description,
    },
  };
}

/** Absolute URL for a path on the live site. */
export function absoluteUrl(path: string) {
  return new URL(path, site.url).href;
}

/** Who publishes the site, for structured data. */
export function organization() {
  return {
    "@type": "Organization",
    name: site.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/apple-icon"),
  };
}

/** A schema.org breadcrumb trail, from the home page down. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map(
      (crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
      }),
    ),
  };
}

/** A schema.org FAQ, so search results can show the questions. */
export function faqPage(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

type Crumb = { name: string; path: string };

/**
 * Structured data for a whole page: what kind of page it is, where it sits in
 * the site (its breadcrumb trail, without "Home") and, for list pages, what's
 * on it. Every main page renders one of these with <JsonLd>.
 */
export function webPage({
  type = "WebPage",
  name,
  description,
  path,
  trail,
  mainEntity,
  extra,
}: {
  type?:
    | "WebPage"
    | "CollectionPage"
    | "AboutPage"
    | "FAQPage"
    | "ItemPage";
  name: string;
  description: string;
  path: string;
  /** The crumbs after Home, ending with this page. */
  trail: Crumb[];
  mainEntity?: Record<string, unknown>;
  /** Any other schema.org properties for this page type. */
  extra?: Record<string, unknown>;
}) {
  // The breadcrumb sits inside the page, so it doesn't need its own @context
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { "@context": _context, ...breadcrumb } = breadcrumbs(trail);
  return {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", name: site.name, url: absoluteUrl("/") },
    publisher: organization(),
    breadcrumb,
    ...(mainEntity ? { mainEntity } : {}),
    ...extra,
  };
}

/** A schema.org list of links, for index pages such as the blog or products. */
export function itemList(items: { name: string; path: string }[]) {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}
