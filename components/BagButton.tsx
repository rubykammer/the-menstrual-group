"use client";

import Link from "next/link";
import { bagCount, useBag } from "@/lib/bag";

export function BagButton({
  className,
  current,
  onClick,
}: {
  className: string;
  current: boolean;
  onClick?: () => void;
}) {
  const count = bagCount(useBag());
  return (
    <Link
      href="/shop/bag"
      title="Bag"
      aria-current={current ? "page" : undefined}
      onClick={onClick}
      className={`relative ${className}`}
    >
      <span className="sr-only">
        Bag{count > 0 ? `, ${count} item${count === 1 ? "" : "s"}` : ""}
      </span>
      <svg
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" />
        <path d="M9 10V7a3 3 0 0 1 6 0v3" />
      </svg>
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary-strong px-1 text-xs leading-5 font-extrabold text-on-primary"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
