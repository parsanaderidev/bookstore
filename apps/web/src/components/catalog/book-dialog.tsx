"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Book } from "@/lib/types";
import { getBook } from "@/lib/api";
import { formatPrice, useCart } from "@/lib/cart";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { BookCover } from "./book-cover";

export function BookDialog({
  book,
  onClose,
}: {
  book: Book;
  onClose: () => void;
}) {
  const { add, openCart } = useCart();
  const [fresh, setFresh] = useState<Book | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);

  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useFocusTrap(panelRef);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Show the passed copy immediately, then quietly replace it with live data.
  useEffect(() => {
    let cancelled = false;

    getBook(book.id)
      .then((next) => {
        if (!cancelled) setFresh(next);
      })
      .catch(() => {
        if (!cancelled) setSavedOnly(true);
      });

    return () => {
      cancelled = true;
    };
  }, [book.id]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  const current = fresh ?? book;
  const outOfStock = current.stock === 0;

  function handleAdd() {
    if (outOfStock) return;

    add(current);
    onClose();
    openCart();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 animate-fade bg-ink/25 backdrop-blur-[1px]"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg animate-rise overflow-y-auto overscroll-contain border border-line bg-paper sm:max-h-[calc(100dvh-3rem)]"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3 sm:px-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            From the shelf
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close book details"
            className="flex h-8 w-8 items-center justify-center border border-line text-ink transition-colors hover:border-ink hover:bg-wash"
          >
            <svg
              aria-hidden="true"
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 1L11 11M11 1L1 11"
                stroke="currentColor"
                strokeWidth="1.25"
              />
            </svg>
          </button>
        </div>

        <div className="grid gap-6 p-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-7 sm:p-6">
          <div className="mx-auto w-40 sm:mx-0 sm:w-full">
            <BookCover book={current} size="large" />
          </div>

          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-xl font-medium tracking-tight text-ink"
            >
              {current.title}
            </h2>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {current.author}
            </p>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-mono text-sm tabular text-ink">
                {formatPrice(current.price)}
              </p>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                <span
                  aria-hidden="true"
                  className={`inline-block h-1 w-1 ${
                    outOfStock ? "bg-line-strong" : "bg-ink"
                  }`}
                />
                {outOfStock ? "Out of stock" : `${current.stock} in stock`}
              </p>
            </div>

            <p className="mt-4 text-sm leading-6 text-ink-soft">
              A compact edition from the shelf. Stock is live, so the number
              you see is the number we have.
            </p>

            {savedOnly ? (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Showing saved details
              </p>
            ) : null}

            <button
              type="button"
              onClick={handleAdd}
              disabled={outOfStock}
              aria-disabled={outOfStock}
              className="mt-5 h-9 w-full border border-ink bg-ink font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors enabled:hover:bg-ink-soft disabled:cursor-not-allowed disabled:border-line disabled:bg-wash disabled:text-muted"
            >
              {outOfStock ? "Out of stock" : "Add to cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
