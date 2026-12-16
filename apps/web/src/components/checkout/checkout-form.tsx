"use client";

import { useState, type FormEvent } from "react";
import { ApiError, placeOrder } from "@/lib/api";
import { formatPrice, useCart } from "@/lib/cart";
import type { OrderReceipt } from "@/lib/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  name?: string;
  email?: string;
}

export function CheckoutForm({
  onPlaced,
  onBack,
}: {
  onPlaced: (receipt: OrderReceipt, email: string) => void;
  onBack: () => void;
}) {
  const { lines, subtotal } = useCart();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function clearFieldError(field: keyof FieldErrors) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const nextErrors: FieldErrors = {};

    if (!trimmedName) nextErrors.name = "Enter your name.";
    if (!trimmedEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email) return;

    setPending(true);
    setSubmitError(null);

    try {
      const receipt = await placeOrder({
        customerName: trimmedName,
        customerEmail: trimmedEmail,
        items: lines.map((line) => ({
          bookId: line.book.id,
          quantity: line.quantity,
        })),
      });
      onPlaced(receipt, trimmedEmail);
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : "Something went wrong while placing the order.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="py-5">
      <button
        type="button"
        onClick={onBack}
        className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
      >
        ← Back to cart
      </button>

      <div className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="checkout-name"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
          >
            Full name
          </label>
          <input
            id="checkout-name"
            name="name"
            type="text"
            autoFocus
            autoComplete="name"
            value={name}
            placeholder="Ada Lovelace"
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "checkout-name-error" : undefined}
            className="mt-1.5 h-9 w-full border border-line bg-paper px-2.5 text-sm placeholder:text-muted/70 focus:border-ink focus:outline-none"
          />
          {errors.name ? (
            <p
              id="checkout-name-error"
              className="mt-1.5 text-[11px] text-red-600"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="checkout-email"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
          >
            Email
          </label>
          <input
            id="checkout-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            placeholder="ada@example.com"
            onChange={(event) => {
              setEmail(event.target.value);
              clearFieldError("email");
            }}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "checkout-email-error" : undefined}
            className="mt-1.5 h-9 w-full border border-line bg-paper px-2.5 text-sm placeholder:text-muted/70 focus:border-ink focus:outline-none"
          />
          {errors.email ? (
            <p
              id="checkout-email-error"
              className="mt-1.5 text-[11px] text-red-600"
            >
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5 border border-line p-3">
        <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          Order summary
        </p>
        <ul className="divide-y divide-line">
          {lines.map((line) => (
            <li
              key={line.book.id}
              className="flex items-baseline justify-between gap-3 py-1.5"
            >
              <span className="min-w-0 flex-1 truncate text-[12px] text-ink">
                {line.book.title}
              </span>
              <span className="shrink-0 font-mono text-[10px] text-muted">
                × {line.quantity}
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular text-ink">
                {formatPrice(line.book.price * line.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-3 space-y-1.5 border-t border-line pt-3">
          <div className="flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            <span>Subtotal</span>
            <span className="tabular">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-line pt-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink">
              Total
            </span>
            <span className="font-mono text-[13px] tabular text-ink">
              {formatPrice(subtotal)}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 font-mono text-[10px] text-muted">
        Demo checkout — no card is collected.
      </p>

      {submitError ? (
        <div role="alert" className="mt-4 border border-line p-3">
          <p className="text-[12px] font-medium text-ink">
            {"The order wasn't placed."}
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
            {submitError}
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
            Your cart is unchanged — adjust and try again.
          </p>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending || lines.length === 0}
        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 bg-ink text-sm font-medium text-paper transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-ink"
      >
        {pending ? (
          <>
            <svg
              className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="8"
                cy="8"
                r="6"
                stroke="currentColor"
                strokeWidth="1.5"
                opacity="0.35"
              />
              <path
                d="M8 2a6 6 0 0 1 6 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            Placing order…
          </>
        ) : (
          "Place order"
        )}
      </button>
    </form>
  );
}
