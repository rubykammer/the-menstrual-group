import { ogArt, ogContentType, ogImage, ogSize } from "@/lib/og";
import { comparisons, getComparison } from "@/lib/comparisons";

export const alt = "A period product comparison from The Menstrual Group";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return comparisons.map((comparison) => ({ slug: comparison.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const comparison = getComparison((await params).slug);
  return ogImage({
    title: comparison ? `${comparison.title}: which suits you?` : "Compare period products",
    label: "Period products compared",
    art: ogArt.product(comparison?.a ?? "menstrual-cup"),
  });
}
