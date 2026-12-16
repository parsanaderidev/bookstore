# Shelf — Bookstore

A small full-stack bookstore: a Next.js storefront backed by an Express API and a real SQLite database. Browse five classics, watch live stock, build a cart, and place a simulated order that actually writes to the database and decrements inventory.

No payment provider, no mocks in the inventory path — just a clean demo of a typed frontend talking to a transactional backend.

## Features

- **Live catalog** — books, prices, and stock are read straight from SQLite.
- **Search and stock filters** — find a title or hide sold-out books.
- **Book details** — a dialog backed by `GET /api/books/:id`.
- **Persistent cart** — quantities are capped at available stock and saved in `localStorage`, so a refresh keeps your cart.
- **Transactional checkout** — one SQLite transaction validates stock, inserts the order and its line items, and decrements inventory. If any line fails, nothing is written.
- **Receipt** — shows the order id and total, then the catalog refetches.
- **Shared API contracts** — request and response types live in one workspace package so the API and web app cannot drift.
- **Thoughtful UI** — responsive, keyboard accessible, Vercel-inspired paper-white design with Geist Sans and Geist Mono.

## Tech stack

| Layer      | Tools                                                          |
| ---------- | -------------------------------------------------------------- |
| Frontend   | Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript  |
| Backend    | Bun, Express 5, TypeScript                                     |
| Database   | SQLite via `bun:sqlite` (WAL mode, foreign keys on)            |
| Shared     | `@bookstore/shared` — TypeScript types for the API contract    |
| Tooling    | Bun workspaces, ESLint, Turbopack                              |

## Project structure

```text
bookstore/
├── apps/
│   ├── api/                     # Express + SQLite API
│   │   ├── data/                # Local SQLite database (git-ignored)
│   │   ├── .env.example
│   │   └── src/
│   │       ├── db/              # Connection, schema, seed data
│   │       ├── routes/          # books, orders, health routers
│   │       ├── services/        # Order transaction logic
│   │       ├── app.ts           # Express app assembly and middleware
│   │       ├── config.ts        # Environment configuration
│   │       ├── errors.ts        # HttpError
│   │       ├── validation.ts    # Request validation
│   │       └── index.ts         # Server entry point
│   └── web/                     # Next.js storefront
│       ├── .env.example
│       ├── next.config.ts       # /api/* proxy and Turbopack config
│       └── src/
│           ├── app/             # App Router layout, page, design tokens
│           ├── components/
│           │   ├── layout/      # Header, footer
│           │   ├── catalog/     # Shelf, book card, dialog, covers
│           │   ├── cart/        # Cart sheet, cart line
│           │   └── checkout/    # Checkout form, receipt
│           ├── hooks/           # useFocusTrap
│           └── lib/             # API client, cart context, shared types
├── packages/
│   └── shared/                  # @bookstore/shared — API contract types
├── package.json                 # Bun workspace root and scripts
├── LICENSE
└── README.md
```

## Getting started

### Prerequisites

- [Bun](https://bun.com) 1.4.2 or newer

### Install

From the repository root:

```bash
bun install
```

### Run both apps

```bash
bun run dev
```

This starts the API on `http://localhost:4000` and the storefront on `http://localhost:3000`.

### Or run them separately

```bash
bun run dev:api   # API only
bun run dev:web   # storefront only
```

The database file (`apps/api/data/bookstore.sqlite`) is created automatically on first run and seeded with five books.

## Configuration

Both apps work out of the box. To customize them, copy the example files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

| Variable              | Default                 | Used by  | Purpose                                                       |
| --------------------- | ----------------------- | -------- | ------------------------------------------------------------- |
| `PORT`                | `4000`                  | API      | Port the Express server listens on.                           |
| `CORS_ORIGIN`         | `http://localhost:3000` | API      | Origin allowed by CORS.                                       |
| `DATABASE_PATH`       | `./data/bookstore.sqlite` | API    | SQLite file, resolved relative to `apps/api` unless absolute. |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Web      | Origin of the Express API. Leave unset for local development. |

The frontend proxies `/api/*` to the API origin via `apps/web/next.config.ts`, so the browser only talks to the Next.js origin and CORS stays out of the way.

## API

Base URL: `http://localhost:4000`

| Method | Endpoint         | Description                                      |
| ------ | ---------------- | ------------------------------------------------ |
| `GET`  | `/api/health`    | Liveness check; verifies the database responds.  |
| `GET`  | `/api/books`     | List all books, ordered by id.                   |
| `GET`  | `/api/books/:id` | Fetch one book, or `404` if it doesn't exist.    |
| `POST` | `/api/orders`    | Place a simulated order and decrement stock.     |

### `POST /api/orders`

```json
{
  "customerName": "Ada Lovelace",
  "customerEmail": "ada@example.com",
  "items": [{ "bookId": 1, "quantity": 2 }]
}
```

Success — `201 Created`:

```json
{
  "message": "Order placed successfully!",
  "orderId": 1,
  "total": 21.98
}
```

Errors return `{ "error": "..." }`:

| Status | Meaning                                                              |
| ------ | -------------------------------------------------------------------- |
| `400`  | Missing or invalid fields, or malformed JSON.                        |
| `404`  | Unknown book id, or unknown route.                                   |
| `409`  | Not enough stock for a requested book.                               |
| `500`  | Unexpected server error.                                             |

## Database schema

```sql
books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  cover_color TEXT NOT NULL
)

orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  total REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)

order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  book_id INTEGER NOT NULL REFERENCES books(id),
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL
)
```

`order_items.unit_price` snapshots the price at checkout time, so later price changes don't rewrite history.

## Scripts

| Command             | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `bun run dev`       | Run the API and web app together.                  |
| `bun run dev:api`   | Start the Express API with hot reload.             |
| `bun run dev:web`   | Start the Next.js dev server.                      |
| `bun run build`     | Create a production build of the web app.          |
| `bun run lint`      | Lint the web app.                                  |
| `bun run typecheck` | Type-check every workspace package.                |
| `bun run check`     | Run typecheck, lint, and build in one go.          |

## Notes

- Checkout is simulated; no card details are collected and no money moves.
- The SQLite file is intentionally git-ignored — it is rebuilt and reseeded on first run.
- The seeded catalog is five public-domain classics.

## License

[MIT](LICENSE) © Parsa Naderi
