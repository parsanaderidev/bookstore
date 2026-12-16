# @bookstore/api

Express 5 + SQLite API for the Shelf bookstore, running on Bun.

## Development

Run from the repository root (recommended, so the web app starts too):

```bash
bun install
bun run dev
```

Or run just this app:

```bash
bun run dev:api
# or, from this folder:
bun run dev
```

The server listens on `http://localhost:4000` by default.

## Layout

```text
src/
├── db/
│   ├── index.ts    # Opens SQLite, applies pragmas, creates schema, seeds books
│   ├── schema.ts   # Table definitions
│   └── seed.ts     # Initial catalog
├── routes/
│   ├── health.ts   # GET /api/health
│   ├── books.ts    # GET /api/books, GET /api/books/:id
│   └── orders.ts   # POST /api/orders
├── services/
│   └── orders.ts   # Transactional order creation and stock decrement
├── app.ts          # Express app, middleware, error handling
├── config.ts       # PORT, CORS_ORIGIN, DATABASE_PATH
├── errors.ts       # HttpError
├── validation.ts   # Order payload validation
└── index.ts        # Entry point
```

## Configuration

Copy `.env.example` to `.env` to override defaults:

| Variable        | Default                   | Purpose                                       |
| --------------- | ------------------------- | --------------------------------------------- |
| `PORT`          | `4000`                    | Port the API listens on.                      |
| `CORS_ORIGIN`   | `http://localhost:3000`   | Allowed browser origin.                       |
| `DATABASE_PATH` | `./data/bookstore.sqlite` | SQLite file, relative to this package.        |

## Endpoints

| Method | Path             | Notes                                                   |
| ------ | ---------------- | ------------------------------------------------------- |
| `GET`  | `/api/health`    | Returns `{ "status": "ok" }` when the DB responds.      |
| `GET`  | `/api/books`     | All books ordered by id.                                |
| `GET`  | `/api/books/:id` | One book, or `404`.                                     |
| `POST` | `/api/orders`    | Validates the payload, then runs one SQLite transaction. |

### Order errors

- `400` — invalid or missing fields, or malformed JSON.
- `404` — book id does not exist.
- `409` — insufficient stock. The transaction rolls back, so no partial order is written.

## Database

The SQLite file lives at `data/bookstore.sqlite` (git-ignored) and is created and seeded automatically on first start. Schema: `books`, `orders`, `order_items`.

## Scripts

| Command            | Description                          |
| ------------------ | ------------------------------------ |
| `bun run dev`      | Start with hot reload.               |
| `bun run start`    | Start without hot reload.            |
| `bun run typecheck`| Run `tsc --noEmit`.                  |
