# @bookstore/web — Shelf storefront

A Next.js 16 frontend for the Express + SQLite bookstore API in `../../apps/api`. The design is Vercel-inspired: paper white, hairline borders, Geist Sans and Geist Mono, with each book's `cover_color` as the only saturated accent.

## Run it

From the repository root:

```bash
bun install
bun run dev
```

Or start just the two processes:

```bash
# terminal 1 — API on http://localhost:4000
bun run dev:api

# terminal 2 — app on http://localhost:3000
bun run dev:web
```

`next.config.ts` proxies `/api/*` to `http://localhost:4000`, so the browser only ever talks to the Next.js origin and CORS stays out of the way. Override the target with `NEXT_PUBLIC_API_URL` if the API lives elsewhere (see `.env.example`).

## Screens

- `/` — hero, live catalog with search and stock filters, how-it-works.
- Catalog cards open a detail dialog backed by `GET /api/books/:id`.
- Cart sheet with quantity limits from live stock, persisted in `localStorage`.
- Checkout calls `POST /api/orders` (simulated payment) and shows a receipt with the order id and total. The backend transaction re-checks stock and decrements inventory, then the catalog refetches.

## Layout

```text
src/
├── app/                  # layout, page, global design tokens
├── components/
│   ├── layout/           # header, footer
│   ├── catalog/          # catalog, book card, book dialog, covers, spine
│   ├── cart/             # cart sheet, cart line
│   └── checkout/         # checkout form, order receipt
├── hooks/                # useFocusTrap
└── lib/                  # API client, cart context, shared types
```

API request and response types are re-exported from `@bookstore/shared` so the frontend stays in sync with the backend contract.

## Scripts

| Command            | Description                  |
| ------------------ | ---------------------------- |
| `bun run dev`      | Start the Next.js dev server. |
| `bun run build`    | Create a production build.    |
| `bun run start`    | Serve the production build.   |
| `bun run lint`     | Lint with ESLint.             |
| `bun run typecheck`| Run `tsc --noEmit`.           |
