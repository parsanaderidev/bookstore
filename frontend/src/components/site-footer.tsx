export function SiteFooter() {
  return (
    <footer id="about" className="border-t border-line">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-3">
        <div>
          <p className="text-sm font-semibold tracking-tight">Shelf</p>
          <p className="mt-2 max-w-[28ch] text-sm leading-6 text-muted">
            A small bookstore with a small inventory. Prices and stock come
            straight from a SQLite file.
          </p>
        </div>

        <dl className="space-y-2 font-mono text-[10px] uppercase tracking-[0.14em]">
          <div className="flex gap-3">
            <dt className="w-20 text-muted">Frontend</dt>
            <dd className="text-ink-soft">Next.js · Tailwind</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-20 text-muted">Backend</dt>
            <dd className="text-ink-soft">Express · Bun · SQLite</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-20 text-muted">Payments</dt>
            <dd className="text-ink-soft">Simulated — no card charged</dd>
          </div>
        </dl>

        <div className="flex flex-col items-start gap-3 md:items-end">
          <a
            href="#catalog"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Back to the shelf
          </a>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            © 2026 Shelf
          </p>
        </div>
      </div>
    </footer>
  );
}
