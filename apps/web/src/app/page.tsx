import { Catalog } from "@/components/catalog/catalog";
import { CartSheet } from "@/components/cart/cart-sheet";

const STEPS = [
  {
    number: "01",
    title: "Pick a title",
    body: "Every card on the shelf is a row in the books table. If stock is zero, the card says so and the button stays closed.",
    meta: "GET /api/books",
  },
  {
    number: "02",
    title: "Build a cart",
    body: "Quantities stop at what is actually on the shelf. The cart lives in your browser, so a refresh will not lose it.",
    meta: "localStorage",
  },
  {
    number: "03",
    title: "Place a demo order",
    body: "One transaction checks stock, writes the order and its items, then decrements inventory. If any line fails, nothing is written.",
    meta: "POST /api/orders",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="grid-paper pointer-events-none absolute inset-0 opacity-80 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]"
        />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-20 sm:px-8 sm:pb-24 sm:pt-28">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="animate-fade font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Independent books
                <span aria-hidden="true" className="mx-2 text-line-strong">
                  /
                </span>
                Catalog 001–005
              </p>

              <h1 className="animate-rise mt-6 text-[clamp(2.5rem,7vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-balance">
                The whole store
                <br />
                fits on one shelf.
              </h1>

              <p className="mt-7 max-w-md text-[15px] leading-7 text-muted">
                Five classics, priced in plain numbers. Stock is live, the cart
                is real, and checkout is simulated. No card, no charge.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a
                  href="#catalog"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-colors hover:bg-ink-soft"
                >
                  Browse the shelf
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M8 3v10M4 9l4 4 4-4" strokeLinecap="square" />
                  </svg>
                </a>
                <a
                  href="#how"
                  className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
                >
                  How it works
                </a>
              </div>
            </div>

            <dl className="hidden w-56 shrink-0 space-y-2 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted lg:block">
              <div className="flex items-baseline justify-between gap-6">
                <dt>Store</dt>
                <dd className="text-ink">Open</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6">
                <dt>Checkout</dt>
                <dd className="text-ink">Demo</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6">
                <dt>Inventory</dt>
                <dd className="text-ink">Live SQLite</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <Catalog />

      <section id="how" className="scroll-mt-14 border-t border-line">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                How it works
              </p>
              <h2 className="mt-3 max-w-md text-2xl font-medium tracking-[-0.03em] text-balance sm:text-3xl">
                From shelf to receipt in three steps.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-muted">
              Nothing here is mocked except the payment. Every price and stock
              count comes from the same SQLite database the API writes to.
            </p>
          </div>

          <ol className="mt-12 grid gap-px border-t border-line md:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="border-b border-line py-7 md:border-b-0 md:border-l md:px-7 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                    {step.number}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    {step.meta}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-medium tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[34ch] text-sm leading-6 text-muted">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CartSheet />
    </main>
  );
}
