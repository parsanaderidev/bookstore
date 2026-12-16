/**
 * API contract shared by the Express API and the Next.js storefront.
 */

export interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  stock: number;
  cover_color: string;
}

export interface OrderItemInput {
  bookId: number;
  quantity: number;
}

export interface OrderPayload {
  customerName: string;
  customerEmail: string;
  items: OrderItemInput[];
}

export interface OrderReceipt {
  message: string;
  orderId: number;
  total: number;
}

export interface HealthResponse {
  status: "ok";
}
