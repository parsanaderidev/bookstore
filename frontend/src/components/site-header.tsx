"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export function SiteHeader() {
  const { count, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          aria-label="Shelf — home"
        >
          <span className="flex h-3 w-3.5 items-end gap-[2px]" aria-hidden="true">
            <span className="h-full w-px bg-ink" />
            <span className="h-2/3 w-px bg-ink" />
            <span className="h-1/3 w-px bg-ink" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-ink">
            Shelf
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:inline">
            books
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Sections">
          <a
            href="#catalog"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
          >
            Catalog
          </a>
          <a
            href="#how"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
          >
            How it works
          </a>
        </nav>

        <button
          type="button"
          onClick={openCart}
          className="group inline-flex h-8 items-center gap-2 border border-line px-2.5 transition-colors hover:border-ink"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
            Cart
          </span>
          <span
            className="flex h-4 min-w-4 items-center justify-center bg-ink px-1 font-mono text-[10px] tabular text-paper transition-colors group-hover:bg-ink-soft"
            aria-label={`${count} ${count === 1 ? "item" : "items"} in cart`}
          >
            {count}
          </span>
        </button>
      </div>
    </header>
  );
}
