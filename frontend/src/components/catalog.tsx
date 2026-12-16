"use client";

import { useEffect, useId, useMemo, useState } from "react";
import type { Book } from "@/lib/types";
import { getBooks } from "@/lib/api";
import { formatPrice, useCart } from "@/lib/cart";
import { BookCard } from "./book-card";
import { BookDialog } from "./book-dialog";

type Status = "loading" | "error" | "ready";
type ShelfFilter = "all" | "in-stock" | "under-10";

const FILTERS: { id: ShelfFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "in-stock", label: "In stock" },
  { id: "under-10", label: "Under $10" },
];

const GRID =
  "grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-6";

const STAT_CELL = [
  "py-4 pr-4 sm:pr-5",
  "border-l border-line py-4 pl-4 pr-4 sm:pl-5 sm:pr-5",
  "border-t border-line py-4 pr-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pr-5",
  "border-l border-t border-line py-4 pl-4 sm:border-t-0 sm:pl-5",
];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function Catalog() {
  const { catalogVersion } = useCart();
  const [books, setBooks] = useState<Book[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ShelfFilter>("all");
  const [selected, setSelected] = useState<Book | null>(null);

  const searchId = useId();

  useEffect(() => {
    let cancelled = false;

    getBooks()
      .then((next) => {
        if (cancelled) return;
        setBooks(next);
        setError("");
        setStatus("ready");
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "An unexpected error interrupted the request.",
        );
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [catalogVersion, reloadKey]);

  const sorted = useMemo(
    () => [...books].sort((a, b) => a.id - b.id),
    [books],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return sorted.filter((book) => {
      const matchesQuery =
        needle.length === 0 ||
        book.title.toLowerCase().includes(needle) ||
        book.author.toLowerCase().includes(needle);

      const matchesFilter =
        filter === "all" ||
        (filter === "in-stock" ? book.stock > 0 : book.price < 10);

      return matchesQuery && matchesFilter;
    });
  }, [sorted, query, filter]);

  const initialLoading = status === "loading" && books.length === 0;
  const loaded = status === "ready";
  const totalCopies = sorted.reduce((total, book) => total + book.stock, 0);
  const lowestPrice =
    sorted.length > 0 ? Math.min(...sorted.map((book) => book.price)) : null;

  const stats = [
    { label: "Titles", value: loaded ? pad(sorted.length) : "—" },
    { label: "Copies in stock", value: loaded ? pad(totalCopies) : "—" },
    {
      label: "Lowest price",
      value: loaded && lowestPrice !== null ? formatPrice(lowestPrice) : "—",
    },
    { label: "Source", value: "SQLite · live" },
  ];

  function clearFilters() {
    setQuery("");
    setFilter("all");
  }

  function retry() {
    setStatus(books.length > 0 ? "ready" : "loading");
    setReloadKey((key) => key + 1);
  }

  return (
    <section id="catalog" className="scroll-mt-14">
      <div className="border-y border-line">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div
            aria-hidden="true"
            className="flex h-4 items-end justify-between gap-px overflow-hidden border-b border-line"
          >
            {Array.from({ length: 60 }, (_, tick) => (
              <span
                key={tick}
                className={`w-px shrink-0 ${
                  tick % 5 === 0 ? "h-3 bg-line-strong" : "h-1.5 bg-line"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <dl className="grid grid-cols-2 sm:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={stat.label} className={STAT_CELL[index]}>
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-lg font-medium tabular tracking-tight text-ink">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-64">
            <label htmlFor={searchId} className="sr-only">
              Search books by title or author
            </label>
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title or author"
              className="h-8 w-full border border-line bg-paper px-2.5 font-mono text-[11px] text-ink transition-colors placeholder:text-muted hover:border-line-strong focus-visible:border-ink"
            />
          </div>

          <div
            role="group"
            aria-label="Filter the shelf"
            className="flex w-full sm:w-auto"
          >
            {FILTERS.map((option) => {
              const active = filter === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.id)}
                  className={`relative -ml-px h-8 flex-1 border px-3 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors first:ml-0 sm:flex-none ${
                    active
                      ? "z-10 border-ink bg-ink text-paper"
                      : "border-line text-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <p
          aria-live="polite"
          className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
        >
          {loaded
            ? `${pad(filtered.length)} of ${pad(sorted.length)} titles`
            : "— of — titles"}
        </p>

        <div className="mt-6 pb-16 sm:mt-8">
          {initialLoading ? (
            <ul aria-busy="true" aria-label="Loading books" className={GRID}>
              {Array.from({ length: 5 }, (_, index) => (
                <li key={index} aria-hidden="true">
                  <div className="aspect-[3/4] w-full animate-pulse border border-line bg-wash" />
                  <div className="mt-3 h-2.5 w-16 animate-pulse bg-line" />
                  <div className="mt-2 h-2 w-24 animate-pulse bg-line" />
                </li>
              ))}
            </ul>
          ) : status === "error" ? (
            <div role="alert" className="border border-line px-5 py-8 sm:px-6">
              <p className="text-sm font-medium text-ink">
                The shelf didn&apos;t load.
              </p>
              <p className="mt-1.5 font-mono text-[11px] text-muted">{error}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-4 h-8 border border-line px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              >
                Try again
              </button>
            </div>
          ) : (
            <ul className={GRID}>
              {filtered.length === 0 ? (
                <li className="col-span-full border border-line px-5 py-10">
                  <p className="text-sm font-medium text-ink">
                    Nothing on the shelf matches that.
                  </p>
                  <p className="mt-1.5 max-w-md text-sm leading-6 text-muted">
                    Try a different word, or clear the filters to see every
                    title we have.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ink underline underline-offset-4 transition-colors hover:text-muted"
                  >
                    Clear filters
                  </button>
                </li>
              ) : (
                filtered.map((book, index) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    index={index}
                    onOpen={setSelected}
                  />
                ))
              )}
            </ul>
          )}
        </div>
      </div>

      {selected ? (
        <BookDialog book={selected} onClose={() => setSelected(null)} />
      ) : null}
    </section>
  );
}
