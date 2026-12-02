import { ogArt, ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "A plain-language glossary of period and cycle words";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    title: "Period words, in plain language",
    label: "Glossary",
    art: ogArt.post("menstrual-cycle-explained"),
  });
}
