import type { Book, OrderPayload, OrderReceipt } from "./types";

/**
 * In the browser this stays empty so requests go to /api/* on the Next.js
 * origin (proxied to Express by next.config.ts). Server-side rendering falls
 * back to the Express server directly.
 */
const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window === "undefined" ? "http://localhost:4000" : "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_ORIGIN}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Can't reach the bookstore API. Is the Express server running on port 4000?",
      0,
    );
  }

  const data = (await response.json().catch(() => null)) as
    | { error?: string }
    | T
    | null;

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data && data.error
        ? data.error
        : `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export function getBooks(): Promise<Book[]> {
  return request<Book[]>("/api/books");
}

export function getBook(id: number): Promise<Book> {
  return request<Book>(`/api/books/${id}`);
}

export function placeOrder(payload: OrderPayload): Promise<OrderReceipt> {
  return request<OrderReceipt>("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
