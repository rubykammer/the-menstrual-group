import type { Metadata } from "next";
import { BlogListing } from "@/components/BlogListing";
import { getAllPosts } from "@/lib/posts";
import { JsonLd } from "@/components/JsonLd";
import { itemList, pageMetadata, webPage } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Articles on periods, cycles and health",
  description:
    "Plain-spoken articles on menstrual cycles, period pain, PMS and PMDD, period products, and how to support someone who has a period.",
  path: "/blog",
});

export default function BlogPage() {
  const posts = getAllPosts();
  return (
    <>
      <JsonLd
        data={webPage({
          type: "CollectionPage",
          name: "Articles on periods, cycles and health",
          description: String(metadata.description),
          path: "/blog",
          trail: [{ name: "Blog", path: "/blog" }],
          mainEntity: itemList(
            posts.map((post) => ({ name: post.title, path: `/blog/${post.slug}` })),
          ),
        })}
      />
      <BlogListing posts={posts} />
    </>
  );
}
