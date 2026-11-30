import { ogArt, ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Terms of use for The Menstrual Group";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    title: "The rules, in plain English",
    label: "Terms of use",
    art: ogArt.self(),
  });
}
