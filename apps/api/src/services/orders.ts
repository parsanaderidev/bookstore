import type { OrderPayload, OrderReceipt } from "@bookstore/shared";
import { db } from "../db";
import { HttpError } from "../errors";

interface StockRow {
  id: number;
  title: string;
  price: number;
  stock: number;
}

const getBook = db.prepare("SELECT id, title, price, stock FROM books WHERE id = ?");
const updateStock = db.prepare("UPDATE books SET stock = stock - ? WHERE id = ?");
const insertOrder = db.prepare(
  "INSERT INTO orders (customer_name, customer_email, total) VALUES (?, ?, ?)",
);
const insertOrderItem = db.prepare(
  "INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
);

const createOrderTransaction = db.transaction((payload: OrderPayload) => {
  let total = 0;
  const verifiedItems: { bookId: number; quantity: number; unitPrice: number }[] = [];

  for (const item of payload.items) {
    const book = getBook.get(item.bookId) as StockRow | null;

    if (!book) {
      throw new HttpError(404, `Book ID ${item.bookId} not found.`);
    }
    if (book.stock < item.quantity) {
      throw new HttpError(
        409,
        `Not enough stock for "${book.title}". Available: ${book.stock}`,
      );
    }

    total += book.price * item.quantity;
    verifiedItems.push({ bookId: book.id, quantity: item.quantity, unitPrice: book.price });
    updateStock.run(item.quantity, book.id);
  }

  const roundedTotal = Number(total.toFixed(2));
  const order = insertOrder.run(payload.customerName, payload.customerEmail, roundedTotal);
  const orderId = Number(order.lastInsertRowid);

  for (const item of verifiedItems) {
    insertOrderItem.run(orderId, item.bookId, item.quantity, item.unitPrice);
  }

  return { orderId, total: roundedTotal };
});

export function placeOrder(payload: OrderPayload): OrderReceipt {
  const { orderId, total } = createOrderTransaction(payload);
  return { message: "Order placed successfully!", orderId, total };
}
