"use client";

import type { CartLine } from "@/lib/types";
import { formatPrice, useCart } from "@/lib/cart";
import { MiniCover } from "@/components/catalog/spine";

export function CartLineRow({ line }: { line: CartLine }) {
  const { setQuantity, remove } = useCart();
  const { book, quantity } = line;

  const atMinimum = quantity <= 1;
  const atMaximum = quantity >= book.stock;

  return (
    <div className="flex gap-3 border-b border-line py-4 last:border-0">
      <MiniCover
        book={book}
        className="aspect-[3/4] w-12 shrink-0 sm:w-14"
      />

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13px] font-medium leading-snug text-ink">
          {book.title}
        </p>
        <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
          {book.author}
        </p>

        <div className="mt-2.5 inline-flex h-7 items-center border border-line">
          <button
            type="button"
            onClick={() => setQuantity(book.id, quantity - 1)}
            disabled={atMinimum}
            aria-label={`Decrease quantity of ${book.title}`}
            className="flex h-full w-7 items-center justify-center text-ink transition-colors hover:bg-wash disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <span aria-hidden="true">−</span>
          </button>
          <span className="w-8 text-center font-mono text-[11px] tabular text-ink">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity(book.id, quantity + 1)}
            disabled={atMaximum}
            aria-label={`Increase quantity of ${book.title}`}
            className="flex h-full w-7 items-center justify-center text-ink transition-colors hover:bg-wash disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <span aria-hidden="true">+</span>
          </button>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-mono text-[12px] tabular text-ink">
          {formatPrice(book.price * quantity)}
        </p>
        <button
          type="button"
          onClick={() => remove(book.id)}
          aria-label={`Remove ${book.title} from cart`}
          className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
