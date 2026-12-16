"use client";

import { useEffect, useRef, useState } from "react";
import type { Book } from "@/lib/types";
import { formatPrice, useCart } from "@/lib/cart";
import { BookCover } from "./book-cover";

interface BookCardProps {
  book: Book;
  index: number;
  onOpen: (book: Book) => void;
}

export function BookCard({ book, onOpen }: BookCardProps) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outOfStock = book.stock === 0;

  useEffect(() => {
    return () => {
      if (timeout.current !== null) {
        clearTimeout(timeout.current);
      }
    };
  }, []);

  function handleAdd() {
    if (outOfStock) return;

    add(book);
    setAdded(true);

    if (timeout.current !== null) {
      clearTimeout(timeout.current);
    }

    timeout.current = setTimeout(() => {
      setAdded(false);
      timeout.current = null;
    }, 1400);
  }

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(book)}
        aria-label={`View details for ${book.title}`}
        aria-haspopup="dialog"
        className="group/cover block w-full text-left"
      >
        <div className="transition-transform duration-300 group-hover/cover:-translate-y-1 group-hover/cover:[&>div]:border-line-strong [&>div]:transition-colors">
          <BookCover book={book} />
        </div>
      </button>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="font-mono text-[12px] tabular text-ink">
          {formatPrice(book.price)}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          <span
            aria-hidden="true"
            className={`inline-block h-1 w-1 ${
              outOfStock ? "bg-line-strong" : "bg-ink"
            }`}
          />
          {outOfStock ? "Out of stock" : `${book.stock} in stock`}
        </span>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={outOfStock}
        aria-disabled={outOfStock}
        className="mt-2.5 h-8 w-full border border-line font-mono text-[10px] uppercase tracking-[0.14em] transition-colors enabled:hover:border-ink enabled:hover:bg-ink enabled:hover:text-paper disabled:cursor-not-allowed disabled:border-line disabled:bg-wash disabled:text-muted"
      >
        {outOfStock ? "Out of stock" : added ? "Added" : "Add to cart"}
      </button>
    </li>
  );
}
