/**
 * The Menstrual Group's own-brand range, sold at /shop. This is a demo shop:
 * nothing is really for sale and no money is taken (see app/shop/actions.ts).
 * Prices are in pence so sums stay exact.
 */

export type ShopItem = {
  slug: string;
  name: string;
  /** What's in the box, shown under the name. */
  size: string;
  /** One line for the card. */
  blurb: string;
  /** Pence. */
  price: number;
  /** Which illustration from components/illustrations/products.tsx to show. */
  art: string;
  /** Links to the matching guide at /products/<slug>, if there is one. */
  guide?: string;
  badge?: string;
};

export const shopItems: ShopItem[] = [
  {
    slug: "everyday-pads",
    name: "Everyday Organic Pads",
    size: "Pack of 14, regular",
    blurb: "Soft organic cotton top layer, wings, and no added fragrance.",
    price: 350,
    art: "pads",
    guide: "pads",
    badge: "Bestseller",
  },
  {
    slug: "organic-tampons",
    name: "Organic Cotton Tampons",
    size: "Pack of 16, regular",
    blurb: "100% organic cotton with a plant-based applicator.",
    price: 375,
    art: "tampons",
    guide: "tampons",
  },
  {
    slug: "soft-cup",
    name: "The Soft Cup",
    size: "One cup, with a cotton pouch",
    blurb: "Medical-grade silicone, soft enough for first-timers. Lasts for years.",
    price: 2200,
    art: "menstrual-cup",
    guide: "menstrual-cup",
  },
  {
    slug: "flex-disc",
    name: "The Flex Disc",
    size: "One reusable disc",
    blurb: "Sits higher than a cup and holds more. Up to 12 hours.",
    price: 2400,
    art: "menstrual-disc",
    guide: "menstrual-disc",
    badge: "New",
  },
  {
    slug: "period-pants",
    name: "Period Pants",
    size: "One pair, heavy flow",
    blurb: "Absorbs about four tampons' worth. Machine washable.",
    price: 1600,
    art: "period-underwear",
    guide: "period-underwear",
  },
  {
    slug: "cloth-pads",
    name: "Washable Cloth Pads",
    size: "Set of 3, day and night",
    blurb: "Snap-fastening wings and a leakproof back layer.",
    price: 1800,
    art: "reusable-pads",
    guide: "reusable-pads",
  },
  {
    slug: "breathable-liners",
    name: "Breathable Liners",
    size: "Pack of 30",
    blurb: "Thin, quiet wrappers, for light days and backup.",
    price: 275,
    art: "panty-liners",
    guide: "panty-liners",
  },
  {
    slug: "care-box",
    name: "The Care Box",
    size: "A gift box",
    blurb:
      "For someone you're supporting: pads, tampons, liners, a heat pack and chocolate.",
    price: 3500,
    art: "care-box",
    badge: "Gift",
  },
];

export const currency = "gbp";
export const freeShippingFrom = 2500;
export const shippingCost = 350;
export const maxQuantity = 10;

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export function formatPrice(pence: number) {
  return money.format(pence / 100);
}

export function getShopItem(slug: string) {
  return shopItems.find((item) => item.slug === slug);
}

/** Our own item for a product guide at /products/<guide>, if we sell one. */
export function getShopItemForGuide(guide: string) {
  return shopItems.find((item) => item.guide === guide);
}

export type BagLine ={ slug: string; quantity: number };

/** "slug:2,slug:1" for the checkout page's address. */
export function encodeLines(lines: BagLine[]) {
  return lines.map((line) => `${line.slug}:${line.quantity}`).join(",");
}

/**
 * Turns whatever came from the browser into lines from the real catalogue,
 * so prices always come from here and never from the visitor.
 */
export function cleanLines(input: unknown): BagLine[] {
  const raw: unknown[] =
    typeof input === "string"
      ? input.split(",").map((part) => {
          const [slug, quantity] = part.split(":");
          return { slug, quantity: Number(quantity) };
        })
      : Array.isArray(input)
        ? input
        : [];

  const merged = new Map<string, number>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const { slug, quantity } = entry as { slug?: unknown; quantity?: unknown };
    if (typeof slug !== "string" || !getShopItem(slug)) continue;
    const count = Math.floor(Number(quantity));
    if (!Number.isFinite(count) || count < 1) continue;
    merged.set(slug, Math.min(maxQuantity, (merged.get(slug) ?? 0) + count));
  }
  return [...merged].map(([slug, quantity]) => ({ slug, quantity }));
}

export function priceLines(lines: BagLine[]) {
  const rows = lines.flatMap((line) => {
    const item = getShopItem(line.slug);
    return item ? [{ item, quantity: line.quantity, total: item.price * line.quantity }] : [];
  });
  const subtotal = rows.reduce((sum, row) => sum + row.total, 0);
  const shipping = subtotal === 0 || subtotal >= freeShippingFrom ? 0 : shippingCost;
  return { rows, subtotal, shipping, total: subtotal + shipping };
}
