export interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  stock: number;
  cover_color: string;
}

export interface CartLine {
  book: Book;
  quantity: number;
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
