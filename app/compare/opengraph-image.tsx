import { ogArt, ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Period products head to head: cups, discs, tampons and pads";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    title: "Period products, head to head",
    label: "Compare",
    art: ogArt.product("menstrual-disc"),
  });
}
