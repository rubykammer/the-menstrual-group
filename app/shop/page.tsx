import type { Metadata } from "next";
import Link from "next/link";
import { ProductArt } from "@/components/illustrations/products";
import { ShopButtons } from "@/components/ShopButtons";
import { formatPrice, freeShippingFrom, shopItems } from "@/lib/shop";
import { JsonLd } from "@/components/JsonLd";
import { itemList, pageMetadata, webPage } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Shop our own range",
  description:
    "The Menstrual Group's own period products: organic pads and tampons, a soft cup, a disc, period pants and a care box for someone you love.",
  path: "/shop",
  shareTitle: "The Menstrual Group shop: period products we'd use ourselves",
});

export default function ShopPage() {
  return (
    <>
      <JsonLd
        data={webPage({
          type: "CollectionPage",
          name: "Shop our own range",
          description: String(metadata.description),
          path: "/shop",
          trail: [{ name: "Shop", path: "/shop" }],
          mainEntity: itemList(
            shopItems.map((item) => ({ name: item.name, path: `/shop#${item.slug}` })),
          ),
        })}
      />
      <header className="page-width pt-12 sm:pt-16">
        <p className="inline-block rounded-full bg-honey px-4 py-1.5 text-sm font-extrabold text-secondary-strong">
          Demo shop: nothing is really for sale and no money is taken
        </p>
        <h1 className="mt-5 max-w-3xl text-4xl sm:text-6xl">
          Period products we&apos;d{" "}
          <span className="text-primary">use ourselves</span>.
        </h1>
        <p className="mt-5 max-w-2xl text-lg sm:text-xl">
          Our own range: organic, plastic-light and honestly priced. Free
          delivery on orders over {formatPrice(freeShippingFrom)}. Not sure
          what suits you?{" "}
          <Link
            href="/products"
            className="font-bold text-primary-strong underline underline-offset-4 hover:text-primary-hover"
          >
            Compare every kind of product
          </Link>
          .
        </p>
      </header>

      <section aria-labelledby="range-heading" className="page-width mt-12 mb-16">
        <h2 id="range-heading" className="sr-only">
          The range
        </h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shopItems.map((item) => (
            <li
              key={item.slug}
              id={item.slug}
              className="reveal flex scroll-mt-24 flex-col overflow-hidden rounded-card bg-surface shadow-soft"
            >
              <div className="relative aspect-[5/3] shrink-0 overflow-hidden">
                <ProductArt slug={item.art} />
                {item.badge && (
                  <span className="absolute top-3 left-3 rounded-full bg-surface px-3 py-1 text-xs font-extrabold tracking-wide text-primary-strong uppercase shadow-soft">
                    {item.badge}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-sm font-extrabold tracking-wide text-muted uppercase">
                  {item.size}
                </p>
                <h3 className="mt-2 text-xl sm:text-2xl">{item.name}</h3>
                <p className="mt-2 text-muted">{item.blurb}</p>
                <div className="mt-auto pt-4">
                  <p className="text-2xl font-extrabold">
                    {formatPrice(item.price)}
                  </p>
                  {item.guide && (
                    <Link
                      href={`/products/${item.guide}`}
                      className="mt-1 inline-block text-sm font-bold text-primary-strong underline underline-offset-4 hover:text-primary-hover"
                    >
                      How it works
                    </Link>
                  )}
                  <ShopButtons slug={item.slug} name={item.name} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
