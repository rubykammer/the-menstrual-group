import { ogArt, ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "What's the best period product for you?";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    title: "What's the best period product for you?",
    label: "Period products",
    art: ogArt.product("period-underwear"),
  });
}
