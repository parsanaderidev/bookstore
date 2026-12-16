import type { Book } from "@/lib/types";

/**
 * The only saturated color in the store comes from each book's cover_color.
 * It is used as a slim spine stripe so the shelf stays black-and-white.
 */
export const COVER_COLORS: Record<string, string> = {
  blue: "#0070F3",
  green: "#16A34A",
  red: "#DC2626",
  pink: "#DB2777",
  yellow: "#CA8A04",
};

export function spineColor(coverColor: string): string {
  return COVER_COLORS[coverColor] ?? "#0A0A0A";
}

/** Tiny typographic cover used inside the cart and receipts. */
export function MiniCover({
  book,
  className = "",
}: {
  book: Book;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden border border-line bg-paper ${className}`}
      aria-hidden="true"
    >
      <span
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: spineColor(book.cover_color) }}
      />
      <div className="flex h-full flex-col justify-between gap-1 p-1.5 pl-2.5">
        <p className="line-clamp-3 text-[7px] font-medium leading-[1.2] tracking-tight text-ink">
          {book.title}
        </p>
        <p className="truncate font-mono text-[5px] uppercase tracking-[0.08em] text-muted">
          {book.author}
        </p>
      </div>
    </div>
  );
}
