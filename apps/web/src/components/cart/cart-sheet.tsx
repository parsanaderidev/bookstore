"use client";

import { useEffect, useRef, useState } from "react";
import { CartLineRow } from "@/components/cart/cart-line";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { OrderReceiptView } from "@/components/checkout/order-receipt";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { formatPrice, useCart } from "@/lib/cart";
import type { OrderReceipt } from "@/lib/types";

type Step = "cart" | "checkout" | "receipt";

export function CartSheet() {
  const { isOpen } = useCart();

  if (!isOpen) return null;

  return <CartSheetPanel />;
}

function CartSheetPanel() {
  const { lines, count, subtotal, closeCart, clear, refreshCatalog } = useCart();
  const [step, setStep] = useState<Step>("cart");
  const [placed, setPlaced] = useState<{
    receipt: OrderReceipt;
    email: string;
  } | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const checkoutButtonRef = useRef<HTMLButtonElement>(null);
  const previousStep = useRef<Step>("cart");
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useFocusTrap(panelRef);

  // Returning from checkout should land on the control that left.
  useEffect(() => {
    if (step === "cart" && previousStep.current !== "cart") {
      checkoutButtonRef.current?.focus();
    }
    previousStep.current = step;
  }, [step]);

  // Remember where focus came from, then move it into the sheet.
  useEffect(() => {
    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeButtonRef.current?.focus();

    return () => {
      previouslyFocusedRef.current?.focus();
    };
  }, []);

  // Lock body scroll while the sheet is mounted.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCart();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeCart]);

  // Removing the last line drops the footer, so keep focus in the dialog.
  useEffect(() => {
    if (step === "cart" && lines.length === 0) {
      closeButtonRef.current?.focus();
    }
  }, [step, lines.length]);

  const itemLabel =
    count === 0 ? "Empty" : `${count} ${count === 1 ? "item" : "items"}`;

  const heading =
    step === "receipt"
      ? "Order receipt"
      : step === "checkout"
        ? "Checkout"
        : "Your cart";

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-ink/25 backdrop-blur-[1px]"
        aria-hidden="true"
        onClick={closeCart}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-sheet-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-105 flex-col border-l border-line bg-paper animate-sheet"
      >
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line px-5">
          <div className="flex items-baseline gap-2.5">
            <h2
              id="cart-sheet-title"
              className="text-sm font-medium text-ink"
            >
              {heading}
            </h2>
            {step === "receipt" ? null : (
              <span className="font-mono text-[10px] tracking-[0.1em] text-muted">
                {itemLabel}
              </span>
            )}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-8 w-8 items-center justify-center border border-line text-ink transition-colors hover:border-ink hover:bg-wash"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        {step === "cart" ? (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-2 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    Cart is empty
                  </p>
                  <p className="max-w-[26ch] text-sm leading-relaxed text-ink-soft">
                    Pick something from the shelf and it will show up here.
                  </p>
                  <a
                    href="#catalog"
                    onClick={closeCart}
                    className="mt-2 inline-flex h-9 items-center justify-center border border-line px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-wash"
                  >
                    Browse the shelf
                  </a>
                </div>
              ) : (
                <div>
                  {lines.map((line) => (
                    <CartLineRow key={line.book.id} line={line} />
                  ))}
                </div>
              )}
            </div>

            {lines.length > 0 ? (
              <div className="shrink-0 space-y-3 border-t border-line p-5">
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      Subtotal
                    </span>
                    <span className="font-mono text-[12px] tabular text-ink">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 border-t border-line pt-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink">
                      Total
                    </span>
                    <span className="font-mono text-[13px] tabular text-ink">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                </div>
                <p className="font-mono text-[10px] leading-relaxed text-muted">
                  Shipping included · Demo checkout, no card charged
                </p>
                <button
                  ref={checkoutButtonRef}
                  type="button"
                  onClick={() => setStep("checkout")}
                  className="inline-flex h-10 w-full items-center justify-center bg-ink text-sm font-medium text-paper transition-colors hover:bg-ink-soft"
                >
                  Checkout
                </button>
              </div>
            ) : null}
          </>
        ) : null}

        {step === "checkout" ? (
          <div className="flex-1 overflow-y-auto px-5">
            <CheckoutForm
              onBack={() => setStep("cart")}
              onPlaced={(receipt, email) => {
                setPlaced({ receipt, email });
                clear();
                refreshCatalog();
                setStep("receipt");
              }}
            />
          </div>
        ) : null}

        {step === "receipt" && placed ? (
          <div className="flex-1 overflow-y-auto">
            <OrderReceiptView
              receipt={placed.receipt}
              email={placed.email}
              onDone={() => {
                setStep("cart");
                closeCart();
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
