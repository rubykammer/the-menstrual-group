import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import type { Source } from "./posts";

/**
 * The glossary lives in Supabase (supabase/glossary.sql), one row per term,
 * and /glossary/<slug> is built from each row. Pages are rebuilt at most once
 * a day (see `revalidate` on the glossary pages), so a row added in the
 * dashboard shows up without a deploy.
 */

export const glossaryCategories = [
  { slug: "cycle", label: "The cycle" },
  { slug: "hormones", label: "Hormones" },
  { slug: "symptoms", label: "Symptoms" },
  { slug: "conditions", label: "Conditions" },
] as const;

export type GlossaryCategory = (typeof glossaryCategories)[number]["slug"];

export type GlossaryTerm = {
  slug: string;
  term: string;
  alsoCalled: string | null;
  category: GlossaryCategory;
  shortDefinition: string;
  body: string;
  relatedPost: string | null;
  relatedTerms: string[];
  sources: Source[];
  updatedAt: string;
};

type Row = {
  slug: string;
  term: string;
  also_called: string | null;
  category: GlossaryCategory;
  short_definition: string;
  body: string;
  related_post: string | null;
  related_terms: string[] | null;
  sources: Source[] | null;
  updated_at: string;
};

// The table's Row Level Security lets the public key read terms and nothing
// else, so it's safe to use here.
function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

/**
 * Every term, A to Z. An empty list if Supabase isn't set up or doesn't
 * answer, so the rest of the site still builds; the glossary then says it's
 * on its way.
 */
export const getGlossary = cache(async (): Promise<GlossaryTerm[]> => {
  const supabase = getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("glossary_terms")
    .select(
      "slug, term, also_called, category, short_definition, body, related_post, related_terms, sources, updated_at",
    )
    .order("term");

  if (error) {
    console.error("Couldn't load the glossary:", error.message);
    return [];
  }

  return (data as Row[]).map((row) => ({
    slug: row.slug,
    term: row.term,
    alsoCalled: row.also_called,
    category: row.category,
    shortDefinition: row.short_definition,
    body: row.body,
    relatedPost: row.related_post,
    relatedTerms: row.related_terms ?? [],
    sources: row.sources ?? [],
    updatedAt: row.updated_at.slice(0, 10),
  }));
});

export async function getGlossaryTerm(slug: string) {
  return (await getGlossary()).find((term) => term.slug === slug);
}

export function getCategoryLabel(category: GlossaryCategory) {
  return glossaryCategories.find((c) => c.slug === category)?.label ?? category;
}
