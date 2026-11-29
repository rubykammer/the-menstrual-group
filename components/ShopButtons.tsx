"use client";

import { useEffect, useState, useTransition } from "react";
import { startCheckout } from "@/app/shop/actions";
import { addToBag } from "@/lib/bag";

/** "Buy now" goes straight to checkout with just this item. */
export function ShopButtons({ slug, name }: { slug: string; name: string }) {
  const [added, setAdded] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <div className="relative z-10 mt-5 flex flex-wrap gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(() => startCheckout([{ slug, quantity: 1 }]))
        }
        className="cursor-pointer rounded-full bg-primary-strong px-5 py-2.5 font-extrabold text-on-primary transition-all duration-200 hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70 motion-safe:hover:-translate-y-0.5"
      >
        {pending ? "Opening checkout…" : "Buy now"}
      </button>
      <button
        type="button"
        onClick={() => {
          addToBag(slug);
          setAdded(true);
        }}
        className="cursor-pointer rounded-full border-2 border-primary-strong px-5 py-2 font-extrabold text-primary-strong transition-colors duration-200 hover:bg-primary-strong hover:text-on-primary"
      >
        {added ? "Added ✓" : "Add to bag"}
      </button>
      <span className="sr-only" aria-live="polite">
        {added ? `${name} added to your bag` : ""}
      </span>
    </div>
  );
}
