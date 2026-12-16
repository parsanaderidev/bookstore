# Shelf — bookstore frontend

A small Next.js 16 frontend for the Express + SQLite bookstore in `../backend`.
The design is Vercel-inspired: paper white, hairline borders, Geist Sans and
Geist Mono, with each book's `cover_color` as the only saturated accent.

## Run it

Two processes, in this order:

```bash
# terminal 1 — API on http://localhost:4000
cd ../backend && bun run src/index.ts

# terminal 2 — app on http://localhost:3000
bun dev
```

`next.config.ts` proxies `/api/*` to `http://localhost:4000`, so the browser
only ever talks to the Next.js origin and CORS stays out of the way. Override
the target with `NEXT_PUBLIC_API_URL` if the API lives elsewhere.

## Screens

- `/` — hero, live catalog with search and stock filters, how-it-works.
- Catalog cards open a detail dialog backed by `GET /api/books/:id`.
- Cart sheet with quantity limits from live stock, persisted in
  `localStorage`.
- Checkout calls `POST /api/orders` (simulated payment) and shows a receipt
  with the order id and total. The backend transaction re-checks stock and
  decrements inventory, then the catalog refetches.

## Layout

```
src/
├── app/            layout, page, global tokens
├── components/     header, footer, catalog, covers, cart sheet, checkout
└── lib/            api client, cart context, shared types
```
