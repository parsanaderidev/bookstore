import type { Book } from "@/lib/types";
import { spineColor } from "./spine";

export function BookCover({
  book,
  size = "card",
}: {
  book: Book;
  size?: "card" | "large";
}) {
  const isLarge = size === "large";

  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden border border-line bg-paper">
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 ${isLarge ? "w-[8px]" : "w-[6px]"}`}
        style={{ backgroundColor: spineColor(book.cover_color) }}
      />

      <div className={`flex h-full flex-col ${isLarge ? "p-7" : "p-4 sm:p-5"}`}>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] tabular text-muted">
          {String(book.id).padStart(2, "0")}
        </p>

        <p
          className={`mt-3 break-words font-medium leading-[1.25] tracking-tight text-ink ${
            isLarge
              ? "line-clamp-3 text-2xl"
              : "line-clamp-5 text-[15px] sm:text-base"
          }`}
        >
          {book.title}
        </p>

        <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-line pt-2">
          <span
            className={`font-mono text-[8px] uppercase tracking-[0.12em] text-muted ${
              isLarge ? "leading-[1.5]" : "truncate"
            }`}
          >
            {book.author}
          </span>
          {isLarge ? null : (
            <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.12em] text-line-strong">
              SHELF
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
