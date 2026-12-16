"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Book, CartLine } from "./types";

const STORAGE_KEY = "shelf.cart.v1";

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  hydrated: boolean;
  openCart: () => void;
  closeCart: () => void;
  add: (book: Book, quantity?: number) => void;
  setQuantity: (bookId: number, quantity: number) => void;
  remove: (bookId: number) => void;
  clear: () => void;
  catalogVersion: number;
  refreshCatalog: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function clamp(quantity: number, stock: number): number {
  if (stock <= 0) return 0;
  return Math.min(Math.max(Math.round(quantity), 1), stock);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [catalogVersion, setCatalogVersion] = useState(0);

  // Restore the cart once, on the client, so server and client markup match.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const restored = parsed.filter(
            (line): line is CartLine =>
              Boolean(line) &&
              typeof line === "object" &&
              "book" in line &&
              "quantity" in line &&
              typeof (line as CartLine).quantity === "number",
          );
          // The saved cart can only be read after mount: rendering it during
          // hydration would make the server and client markup differ.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setLines(restored);
        }
      }
    } catch {
      // A corrupt cart is not worth breaking the page over.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage can be full or blocked; the in-memory cart still works.
    }
  }, [lines, hydrated]);

  // The sheet owns focus and scroll; closing is safe to call from anywhere.
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const add = useCallback((book: Book, quantity = 1) => {
    if (book.stock <= 0) return;
    setLines((current) => {
      const existing = current.find((line) => line.book.id === book.id);
      if (!existing) {
        return [...current, { book, quantity: clamp(quantity, book.stock) }];
      }
      return current.map((line) =>
        line.book.id === book.id
          ? {
              ...line,
              book,
              quantity: clamp(line.quantity + quantity, book.stock),
            }
          : line,
      );
    });
  }, []);

  const setQuantity = useCallback((bookId: number, quantity: number) => {
    setLines((current) =>
      current.flatMap((line) => {
        if (line.book.id !== bookId) return [line];
        const next = clamp(quantity, line.book.stock);
        return next === 0 ? [] : [{ ...line, quantity: next }];
      }),
    );
  }, []);

  const remove = useCallback((bookId: number) => {
    setLines((current) => current.filter((line) => line.book.id !== bookId));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const refreshCatalog = useCallback(
    () => setCatalogVersion((version) => version + 1),
    [],
  );

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((total, line) => total + line.quantity, 0);
    const subtotal = lines.reduce(
      (total, line) => total + line.book.price * line.quantity,
      0,
    );

    return {
      lines,
      count,
      subtotal,
      isOpen,
      hydrated,
      openCart,
      closeCart,
      add,
      setQuantity,
      remove,
      clear,
      catalogVersion,
      refreshCatalog,
    };
  }, [
    lines,
    isOpen,
    hydrated,
    openCart,
    closeCart,
    add,
    setQuantity,
    remove,
    clear,
    catalogVersion,
    refreshCatalog,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider.");
  }
  return context;
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}
