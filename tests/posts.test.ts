import { describe, expect, it } from "vitest";
import {
  getAllPosts,
  getRelatedPosts,
  searchableText,
  slugify,
} from "@/lib/posts";

describe("slugify", () => {
  it("makes heading anchors", () => {
    expect(slugify("What's normal & when to worry?")).toBe(
      "whats-normal-when-to-worry",
    );
    expect(slugify("  Two   spaces ")).toBe("two-spaces");
  });
});

describe("searchableText", () => {
  it("strips links and Markdown marks", () => {
    expect(
      searchableText("## Heading\n**Bold** see [the NHS](https://nhs.uk) > `x`"),
    ).toBe("Heading Bold see the NHS x");
  });
});

describe("the articles in content/posts", () => {
  const posts = getAllPosts();

  it("all load, newest first", () => {
    expect(posts.length).toBeGreaterThan(0);
    const dates = posts.map((post) => post.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it.each(posts.map((post) => [post.slug, post] as const))(
    "%s has the fields the site needs",
    (_slug, post) => {
      expect(post.title).toBeTruthy();
      expect(post.excerpt).toBeTruthy();
      expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(post.updated >= post.date).toBe(true);
      expect(post.readingMinutes).toBeGreaterThanOrEqual(1);
      for (const source of post.sources) {
        expect(source.url).toMatch(/^https:\/\//);
      }
    },
  );

  it("lists hand-picked related posts first, never the post itself", () => {
    for (const post of posts) {
      const related = getRelatedPosts(post, posts.length);
      expect(related.map((r) => r.slug)).not.toContain(post.slug);
      expect(related.slice(0, post.related.length).map((r) => r.slug)).toEqual(
        post.related,
      );
    }
  });
});
