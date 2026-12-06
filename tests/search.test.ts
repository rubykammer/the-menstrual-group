import { describe, expect, it } from "vitest";
import { searchEntries, type SearchEntry } from "@/lib/search";

function entry(slug: string, title: string, summary = "", body = ""): SearchEntry {
  return { slug, title, summary, body, card: null };
}

const entries = [
  entry("a", "Cramps: what helps", "Heat and rest", "ibuprofen and a hot water bottle"),
  entry("b", "Ovulation explained", "When an egg is released", "some people feel cramps"),
  entry("c", "Luteal rage is real", "PMS and mood", "it’s not in your head"),
];

const slugs = (list: SearchEntry[]) => list.map((e) => e.slug);

describe("searchEntries", () => {
  it("returns everything for an empty query", () => {
    expect(searchEntries(entries, "   ")).toBe(entries);
  });

  it("puts title matches ahead of body matches", () => {
    expect(slugs(searchEntries(entries, "cramps"))).toEqual(["a", "b"]);
  });

  it("needs every word to match somewhere", () => {
    expect(slugs(searchEntries(entries, "cramps egg"))).toEqual(["b"]);
    expect(searchEntries(entries, "cramps zebra")).toEqual([]);
  });

  it("ignores case and curly apostrophes", () => {
    expect(slugs(searchEntries(entries, "PMS"))).toEqual(["c"]);
    expect(slugs(searchEntries(entries, "it's not"))).toEqual(["c"]);
  });
});
