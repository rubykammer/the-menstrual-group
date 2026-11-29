"use client";

import Link from "next/link";
import { useSyncExternalStore, useTransition } from "react";
import { ProductArt } from "@/components/illustrations/products";
import { setQuantity, useBag } from "@/lib/bag";
import { formatPrice, freeShippingFrom, maxQuantity, priceLines } from "@/lib/shop";
import { startCheckout } from "../actions";

const noop = () => () => {};

export function BagView() {
  const lines = useBag();
  // The bag lives in this browser, so wait for it before saying it's empty
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [pending, startTransition] = useTransition();
  const { rows, subtotal, shipping, total } = priceLines(lines);

  if (!ready) {
    return <div className="mt-10 h-40 animate-pulse rounded-card bg-peach" />;
  }

  if (rows.length === 0) {
    return (
      <div className="mt-10 rounded-card bg-surface p-8 text-center shadow-soft sm:p-12">
        <p className="text-xl font-bold">Your bag is empty.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-primary-strong px-6 py-3 font-extrabold text-on-primary hover:bg-primary-hover"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-line rounded-card bg-surface shadow-soft">
        {rows.map(({ item, quantity, total: lineTotal }) => (
          <li key={item.slug} className="flex gap-4 p-4 sm:p-6">
            <div className="size-20 shrink-0 overflow-hidden rounded-2xl sm:size-24">
              <ProductArt slug={item.art} />
            </div>
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <h2 className="font-sans text-lg font-extrabold">{item.name}</h2>
                <p className="text-sm text-muted">
                  {item.size} · {formatPrice(item.price)} each
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center rounded-full border-2 border-line">
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, quantity - 1)}
                    className="size-9 cursor-pointer rounded-full font-extrabold hover:bg-peach"
                    aria-label={`One fewer ${item.name}`}
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-bold" aria-label="Quantity">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= maxQuantity}
                    onClick={() => setQuantity(item.slug, quantity + 1)}
                    className="size-9 cursor-pointer rounded-full font-extrabold hover:bg-peach disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={`One more ${item.name}`}
                  >
                    +
                  </button>
                </div>
                <p className="w-20 text-right font-extrabold">{formatPrice(lineTotal)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <section
        aria-labelledby="summary-heading"
        className="rounded-card bg-surface p-6 shadow-soft lg:sticky lg:top-24"
      >
        <h2 id="summary-heading" className="text-2xl">
          Summary
        </h2>
        <dl className="mt-4 space-y-2">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-extrabold">
            <dt>Total</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
        {shipping > 0 && (
          <p className="mt-3 text-sm text-muted">
            Add {formatPrice(freeShippingFrom - subtotal)} more for free delivery.
          </p>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => startCheckout(lines))}
          className="mt-6 w-full cursor-pointer rounded-full bg-primary-strong px-6 py-3 font-extrabold text-on-primary transition-colors duration-200 hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "Opening checkout…" : "Checkout"}
        </button>
        <p className="mt-3 text-center text-sm text-muted">
          Demo checkout: no real payment is taken.
        </p>
      </section>
    </div>
  );
}
