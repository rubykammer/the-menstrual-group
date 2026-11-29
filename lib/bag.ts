import { useSyncExternalStore } from "react";
import { maxQuantity, type BagLine } from "./shop";

/**
 * The shopping bag, kept in this browser's localStorage so it survives page
 * loads without an account. Other tabs pick up changes through the storage
 * event.
 */

const KEY = "tmg:bag";
const empty: BagLine[] = [];
let cache: BagLine[] | null = null;
const listeners = new Set<() => void>();

function read(): BagLine[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed)
      ? parsed.filter(
          (line): line is BagLine =>
            typeof line?.slug === "string" && Number.isInteger(line?.quantity),
        )
      : empty;
  } catch {
    cache = empty;
  }
  return cache;
}

function write(lines: BagLine[]) {
  cache = lines.filter((line) => line.quantity > 0);
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Private browsing can refuse storage; the bag still works for this page.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useBag() {
  return useSyncExternalStore(subscribe, read, () => empty);
}

export function bagCount(lines: BagLine[]) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function addToBag(slug: string, quantity = 1) {
  const lines = read();
  const existing = lines.find((line) => line.slug === slug);
  write(
    existing
      ? lines.map((line) =>
          line.slug === slug
            ? { ...line, quantity: Math.min(maxQuantity, line.quantity + quantity) }
            : line,
        )
      : [...lines, { slug, quantity: Math.min(maxQuantity, quantity) }],
  );
}

export function setQuantity(slug: string, quantity: number) {
  write(
    read().map((line) =>
      line.slug === slug
        ? { ...line, quantity: Math.max(0, Math.min(maxQuantity, quantity)) }
        : line,
    ),
  );
}

export function clearBag() {
  write([]);
}
