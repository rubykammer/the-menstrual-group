import { getGlossary, getGlossaryTerm } from "@/lib/glossary";
import { ogArt, ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "A glossary entry from The Menstrual Group";
export const size = ogSize;
export const contentType = ogContentType;
export const revalidate = 86400;

export async function generateStaticParams() {
  return (await getGlossary()).map((term) => ({ slug: term.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const term = await getGlossaryTerm(slug);
  return ogImage({
    title: term ? `What is ${term.term}?` : "Period words, in plain language",
    label: "Glossary",
    art: ogArt.post(term?.relatedPost ?? slug),
  });
}
