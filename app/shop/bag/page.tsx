import type { Metadata } from "next";
import Link from "next/link";
import { BagView } from "./BagView";

export const metadata: Metadata = {
  title: "Your bag",
  robots: { index: false },
};

export default function BagPage() {
  return (
    <div className="page-width pt-12 pb-16 sm:pt-16">
      <Link
        href="/shop"
        className="text-sm font-bold text-muted transition-colors duration-200 hover:text-primary-strong"
      >
        ← Keep shopping
      </Link>
      <h1 className="mt-4 text-4xl sm:text-5xl">Your bag</h1>
      <BagView />
    </div>
  );
}
