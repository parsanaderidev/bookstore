import express, { type Request, type Response } from 'express';
import cors from 'cors';
import { db } from './db';

const app = express();
const PORT = 4000;

// Allow requests from the Next.js dev server
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// GET /api/books - Fetch all books
app.get("/api/books", (_req: Request, res: Response) => {
    const books = db.query("SELECT * FROM books ORDER BY id ASC").all();
    res.json(books);
});

// GET /api/books/:id - Fetch a single book
app.get("/api/books/:id", (req: Request, res: Response) => {
    const book = db.query("SELECT * FROM books WHERE id = ?").get(req.params.id);
    if (!book) {
        res.status(404).json({ error: "Not Found!"});
        return;
    }
    res.json(book);
});

// POST /api/orders - Simulated checkout (no Stripe)
interface OrderItemInput {
    bookId: number;
    quantity: number;
};

app.post("/api/orders", (req: Request, res: Response) => {
    const { customerName, customerEmail, items } = req.body as {
        customerName: string;
        customerEmail: string;
        items: OrderItemInput[];
    };

    if (!customerName || !customerEmail || !Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: "Missing customer details or cart items."});
        return;
    }

    try {
        const createOrderTx = db.transaction(() => {
            let total = 0;
            const verifiedItems: { bookId: number; quantity: number; unitPrice: number }[] = [];

            const getBook = db.prepare("SELECT id, title, price, stock FROM books WHERE id = ?");
            const updateStock = db.prepare("UPDATE books SET stock = stock - ? WHERE id = ?");

            for (const item of items) {
                const book = getBook.get(item.bookId) as {
                    id: number;
                    title: string;
                    price: number;
                    stock: number;
                } | null;

                if (!book) throw new Error(`Book ID ${item.bookId} not found.`);
                if (book.stock < item.quantity) {
                    throw new Error(`Not enough stock for "${book.title}". Available: ${book.stock}`);
                }

                total += book.price * item.quantity;
                verifiedItems.push({ bookId: book.id, quantity: item.quantity, unitPrice: book.price});
                updateStock.run(item.quantity, book.id);
            }

            const orderResult = db
                .prepare("INSERT INTO orders (customer_name, customer_email, total) VALUES (?, ?, ?)")
                .run(customerName, customerEmail, Number(total.toFixed(2)));

            const orderId = orderResult.lastInsertRowid;

            const insertItem = db.prepare(
                "INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (?, ?, ?, ?)"
            );
            for (const vi of verifiedItems) {
                insertItem.run(orderId, vi.bookId, vi.quantity, vi.unitPrice);
            }

            return { orderId, total: Number(total.toFixed(2)) };
        });

        const result = createOrderTx();
        res.status(201).json({ message: "Order placed successfully!", ...result });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to process order";
        res.status(400).json({ error: message});
    }
});

app.listen(PORT, () => {
    console.log(`Express API running on http://localhost:${PORT}`);
});