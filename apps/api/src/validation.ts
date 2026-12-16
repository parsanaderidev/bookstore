import type { OrderItemInput, OrderPayload } from "@bookstore/shared";
import { HttpError } from "./errors";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseOrderPayload(body: unknown): OrderPayload {
  if (!isRecord(body)) {
    throw new HttpError(400, "Request body must be a JSON object.");
  }

  const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
  const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail.trim() : "";

  if (!customerName) {
    throw new HttpError(400, "customerName is required.");
  }
  if (!customerEmail) {
    throw new HttpError(400, "customerEmail is required.");
  }
  if (!EMAIL_PATTERN.test(customerEmail)) {
    throw new HttpError(400, "customerEmail must be a valid email address.");
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new HttpError(400, "At least one cart item is required.");
  }

  const items: OrderItemInput[] = body.items.map((item, index) => {
    if (!isRecord(item)) {
      throw new HttpError(400, `items[${index}] must be an object.`);
    }
    if (!isPositiveInteger(item.bookId)) {
      throw new HttpError(400, `items[${index}].bookId must be a positive integer.`);
    }
    if (!isPositiveInteger(item.quantity)) {
      throw new HttpError(400, `items[${index}].quantity must be a positive integer.`);
    }

    return { bookId: item.bookId, quantity: item.quantity };
  });

  return { customerName, customerEmail, items };
}
