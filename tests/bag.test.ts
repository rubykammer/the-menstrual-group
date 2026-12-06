// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { maxQuantity } from "@/lib/shop";

// lib/bag.ts caches the bag in module state, so load a fresh copy per test.
async function loadBag() {
  vi.resetModules();
  return import("@/lib/bag");
}

const stored = () => JSON.parse(localStorage.getItem("tmg:bag") ?? "null");

beforeEach(() => localStorage.clear());

describe("the shopping bag", () => {
  it("adds items and merges repeats, capped at the maximum", async () => {
    const { addToBag } = await loadBag();
    addToBag("soft-cup");
    addToBag("soft-cup", 2);
    addToBag("everyday-pads", 50);
    expect(stored()).toEqual([
      { slug: "soft-cup", quantity: 3 },
      { slug: "everyday-pads", quantity: maxQuantity },
    ]);
  });

  it("removes a line when its quantity goes to zero", async () => {
    const { addToBag, setQuantity } = await loadBag();
    addToBag("soft-cup");
    addToBag("flex-disc");
    setQuantity("soft-cup", 0);
    expect(stored()).toEqual([{ slug: "flex-disc", quantity: 1 }]);
  });

  it("empties", async () => {
    const { addToBag, clearBag } = await loadBag();
    addToBag("soft-cup");
    clearBag();
    expect(stored()).toEqual([]);
  });

  it("survives corrupt storage", async () => {
    localStorage.setItem(
      "tmg:bag",
      JSON.stringify([{ slug: "soft-cup", quantity: 1 }, { nope: true }, "x"]),
    );
    const { addToBag } = await loadBag();
    addToBag("flex-disc");
    expect(stored()).toEqual([
      { slug: "soft-cup", quantity: 1 },
      { slug: "flex-disc", quantity: 1 },
    ]);

    localStorage.setItem("tmg:bag", "{not json");
    const fresh = await loadBag();
    fresh.addToBag("soft-cup");
    expect(stored()).toEqual([{ slug: "soft-cup", quantity: 1 }]);
  });

  it("counts items", async () => {
    const { bagCount } = await loadBag();
    expect(
      bagCount([
        { slug: "a", quantity: 2 },
        { slug: "b", quantity: 3 },
      ]),
    ).toBe(5);
  });
});
