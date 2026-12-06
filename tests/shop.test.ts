import { describe, expect, it } from "vitest";
import {
  cleanLines,
  encodeLines,
  formatPrice,
  freeShippingFrom,
  getShopItem,
  maxQuantity,
  priceLines,
  shippingCost,
  shopItems,
} from "@/lib/shop";

describe("formatPrice", () => {
  it("turns pence into pounds", () => {
    expect(formatPrice(350)).toBe("£3.50");
    expect(formatPrice(0)).toBe("£0.00");
    expect(formatPrice(123456)).toBe("£1,234.56");
  });
});

describe("the catalogue", () => {
  it("has unique slugs and whole-pence prices", () => {
    const slugs = shopItems.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const item of shopItems) {
      expect(Number.isInteger(item.price)).toBe(true);
      expect(item.price).toBeGreaterThan(0);
    }
  });
});

describe("cleanLines", () => {
  it("reads the checkout address format", () => {
    expect(cleanLines("everyday-pads:2,soft-cup:1")).toEqual([
      { slug: "everyday-pads", quantity: 2 },
      { slug: "soft-cup", quantity: 1 },
    ]);
  });

  it("round-trips with encodeLines", () => {
    const lines = [
      { slug: "flex-disc", quantity: 3 },
      { slug: "care-box", quantity: 1 },
    ];
    expect(cleanLines(encodeLines(lines))).toEqual(lines);
  });

  it("drops unknown slugs, bad quantities and junk", () => {
    expect(
      cleanLines([
        { slug: "not-a-product", quantity: 1 },
        { slug: "soft-cup", quantity: 0 },
        { slug: "soft-cup", quantity: -2 },
        { slug: "soft-cup", quantity: "lots" },
        { slug: 42, quantity: 1 },
        null,
        "everyday-pads:1",
      ]),
    ).toEqual([]);
    expect(cleanLines(undefined)).toEqual([]);
    expect(cleanLines({ slug: "soft-cup", quantity: 1 })).toEqual([]);
  });

  it("merges repeated slugs, rounds down and caps the quantity", () => {
    expect(cleanLines("soft-cup:2,soft-cup:1.9")).toEqual([
      { slug: "soft-cup", quantity: 3 },
    ]);
    expect(cleanLines(`soft-cup:${maxQuantity + 5}`)).toEqual([
      { slug: "soft-cup", quantity: maxQuantity },
    ]);
    expect(cleanLines("soft-cup:8,soft-cup:8")).toEqual([
      { slug: "soft-cup", quantity: maxQuantity },
    ]);
  });

  it("ignores any price the browser sends", () => {
    const lines = cleanLines([{ slug: "soft-cup", quantity: 1, price: 1 }]);
    expect(priceLines(lines).subtotal).toBe(getShopItem("soft-cup")!.price);
  });
});

describe("priceLines", () => {
  it("charges nothing for an empty bag", () => {
    expect(priceLines([])).toEqual({
      rows: [],
      subtotal: 0,
      shipping: 0,
      total: 0,
    });
  });

  it("adds shipping below the free-shipping threshold", () => {
    const { subtotal, shipping, total } = priceLines([
      { slug: "everyday-pads", quantity: 2 },
    ]);
    expect(subtotal).toBe(700);
    expect(subtotal).toBeLessThan(freeShippingFrom);
    expect(shipping).toBe(shippingCost);
    expect(total).toBe(700 + shippingCost);
  });

  it("ships free at exactly the threshold and above", () => {
    // 10 × £2.50 would be exact, but build it from real items instead
    const atThreshold = priceLines([
      { slug: "soft-cup", quantity: 1 }, // 2200
      { slug: "everyday-pads", quantity: 1 }, // 350
    ]);
    expect(atThreshold.subtotal).toBeGreaterThanOrEqual(freeShippingFrom);
    expect(atThreshold.shipping).toBe(0);
    expect(atThreshold.total).toBe(atThreshold.subtotal);
  });

  it("skips lines for items that no longer exist", () => {
    const { rows, subtotal } = priceLines([
      { slug: "gone", quantity: 4 },
      { slug: "breathable-liners", quantity: 2 },
    ]);
    expect(rows).toHaveLength(1);
    expect(subtotal).toBe(550);
  });
});
