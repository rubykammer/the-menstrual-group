import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cleanLines, encodeLines, formatPrice, priceLines } from "@/lib/shop";
import { DemoCheckoutForm } from "./DemoCheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default async function CheckoutPage({
  searchParams,
}: PageProps<"/shop/checkout">) {
  const { items } = await searchParams;
  const lines = cleanLines(typeof items === "string" ? items : "");
  if (lines.length === 0) redirect("/shop/bag");
  const { rows, subtotal, shipping, total } = priceLines(lines);

  return (
    <div className="page-width pt-12 pb-16 sm:pt-16">
      <Link
        href="/shop/bag"
        className="text-sm font-bold text-muted transition-colors duration-200 hover:text-primary-strong"
      >
        ← Back to your bag
      </Link>
      <h1 className="mt-4 text-4xl sm:text-5xl">Checkout</h1>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <DemoCheckoutForm items={encodeLines(lines)} total={formatPrice(total)} />

        <section
          aria-labelledby="order-heading"
          className="rounded-card bg-surface p-6 shadow-soft lg:sticky lg:top-24"
        >
          <h2 id="order-heading" className="text-2xl">
            Your order
          </h2>
          <ul className="mt-4 space-y-3">
            {rows.map(({ item, quantity, total: lineTotal }) => (
              <li key={item.slug} className="flex justify-between gap-4">
                <span>
                  {item.name}{" "}
                  <span className="text-muted">× {quantity}</span>
                </span>
                <span className="font-bold">{formatPrice(lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4">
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
        </section>
      </div>
    </div>
  );
}
