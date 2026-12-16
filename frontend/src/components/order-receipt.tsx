import { formatPrice } from "@/lib/cart";
import type { OrderReceipt } from "@/lib/types";

export function OrderReceiptView({
  receipt,
  email,
  onDone,
}: {
  receipt: OrderReceipt;
  email: string;
  onDone: () => void;
}) {
  const orderNumber = String(receipt.orderId).padStart(4, "0");

  return (
    <div className="p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-line text-ink">
          <svg
            className="h-4 w-4"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 8.5 6.2 11.7 13 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          Order confirmed
        </p>
      </div>

      <p className="mt-5 font-mono text-3xl font-medium tracking-tight tabular text-ink">
        #{orderNumber}
      </p>

      <dl className="mt-5 divide-y divide-line border-t border-line">
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Status
          </dt>
          <dd className="text-[12px] text-ink">Confirmed</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Total
          </dt>
          <dd className="font-mono text-[12px] tabular text-ink">
            {formatPrice(receipt.total)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Email
          </dt>
          <dd className="min-w-0 break-all text-right font-mono text-[11px] text-ink">
            {email}
          </dd>
        </div>
      </dl>

      <p className="mt-5 text-[12px] leading-relaxed text-ink-soft">
        Your order is in the database and stock has been updated. No payment was
        taken.
      </p>

      <button
        type="button"
        onClick={onDone}
        autoFocus
        className="mt-6 h-10 w-full bg-ink text-sm font-medium text-paper transition-colors hover:bg-ink-soft"
      >
        Back to the shelf
      </button>
    </div>
  );
}
