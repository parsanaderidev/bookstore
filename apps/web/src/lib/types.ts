import type { Book } from "@bookstore/shared";

export type {
  Book,
  OrderItemInput,
  OrderPayload,
  OrderReceipt,
} from "@bookstore/shared";

export interface CartLine {
  book: Book;
  quantity: number;
}
