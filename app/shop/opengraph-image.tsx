import { ogArt, ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "The Menstrual Group shop: period products we'd use ourselves";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    title: "Period products we'd use ourselves",
    label: "The Menstrual Group shop",
    art: ogArt.product("pads"),
  });
}
