"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = { slug: string; quantity: number };

type CartContextValue = {
  items: CartItem[];
  count: number;
  hydrated: boolean;
  add: (slug: string, quantity?: number) => void;
  setQty: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  restoreSample: () => void;
};

const KEY = "biyyam-demo-cart";
const CartContext = createContext<CartContextValue | null>(null);

const SAMPLE_CART: CartItem[] = [
  { slug: "dhanwantharam-thailam-sample", quantity: 1 },
  { slug: "sahacharadi-kashayam-sample", quantity: 1 },
  { slug: "triphala-choornam-sample", quantity: 1 },
];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed.filter((i) => i && typeof i.slug === "string" && Number.isInteger(i.quantity) && i.quantity > 0).map((i) => ({ slug: i.slug, quantity: Math.min(10, i.quantity) })));
        }
      }
    } catch { /* ignore corrupt demo cart */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((s, i) => s + i.quantity, 0),
    hydrated,
    add(slug, quantity = 1) {
      setItems((prev) => {
        const exists = prev.find((i) => i.slug === slug);
        if (exists) return prev.map((i) => i.slug === slug ? { ...i, quantity: Math.min(10, i.quantity + quantity) } : i);
        return [...prev, { slug, quantity: Math.min(10, quantity) }];
      });
    },
    setQty(slug, quantity) {
      if (quantity <= 0) setItems((prev) => prev.filter((i) => i.slug !== slug));
      else setItems((prev) => prev.map((i) => i.slug === slug ? { ...i, quantity: Math.min(10, quantity) } : i));
    },
    remove(slug) { setItems((prev) => prev.filter((i) => i.slug !== slug)); },
    clear() { setItems([]); },
    restoreSample() { setItems(SAMPLE_CART); },
  }), [items, hydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
