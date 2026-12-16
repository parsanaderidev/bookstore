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
- **Thoughtful UI** — responsive, keyboard accessible, Vercel-inspired paper-white design with Geist Sans and Geist Mono.

## Tech stack

| Layer    | Tools                                                          |
| -------- | -------------------------------------------------------------- |
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript  |
| Backend  | Bun, Express 5, TypeScript                                     |
| Database | SQLite via `bun:sqlite` (WAL mode, foreign keys on)            |
| Tooling  | Bun workspaces, ESLint, Turbopack                              |

## Project structure

```
bookstore/
├── package.json          # Bun workspace root
├── backend/
│   └── src/
│       ├── db.ts         # Schema, pragmas, and seed data
│       └── index.ts      # Express API
└── frontend/
    └── src/
        ├── app/          # Layout, home page, design tokens
        ├── components/   # Header, catalog, cart, checkout, covers
        └── lib/          # API client, cart context, shared types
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
# Terminal 1 — API
cd backend
bun run dev

# Terminal 2 — storefront
cd frontend
bun run dev
```

The database file (`backend/bookstore.sqlite`) is created automatically on first run and seeded with five books.

## Configuration

| Variable              | Default                 | Used by   | Purpose                                            |
| --------------------- | ----------------------- | --------- | -------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Frontend  | Origin of the Express API. Leave unset for local development. |

The frontend proxies `/api/*` to the API origin via `next.config.ts`, so the browser only talks to the Next.js origin and CORS stays out of the way.

## API

Base URL: `http://localhost:4000`

| Method | Endpoint         | Description                                  |
| ------ | ---------------- | -------------------------------------------- |
| `GET`  | `/api/books`     | List all books, ordered by id.               |
| `GET`  | `/api/books/:id` | Fetch one book, or `404` if it doesn't exist. |
| `POST` | `/api/orders`    | Place a simulated order and decrement stock. |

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

Errors return `400` with `{ "error": "..." }` for missing fields, unknown books, or insufficient stock.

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

| Location   | Command         | What it does                                  |
| ---------- | --------------- | --------------------------------------------- |
| root       | `bun run dev`   | Run every workspace's `dev` script.           |
| `backend`  | `bun run dev`   | Start the Express API with hot reload.        |
| `frontend` | `bun run dev`   | Start the Next.js dev server.                 |
| `frontend` | `bun run build` | Create a production build.                    |
| `frontend` | `bun run lint`  | Lint the frontend.                            |

## Notes

- Checkout is simulated; no card details are collected and no money moves.
- The SQLite file is intentionally git-ignored — it is rebuilt and reseeded on first run.
- The seeded catalog is five public-domain classics.

## License

[MIT](LICENSE) © Parsa Naderi
