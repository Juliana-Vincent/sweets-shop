import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const MAX_QTY = 20;

export type CartItem = { documentId: string; quantity: number };

type CartState = {
  items: CartItem[];
  add: (documentId: string, quantity?: number) => void;
  setQuantity: (documentId: string, quantity: number) => void;
  remove: (documentId: string) => void;
  clear: () => void;
};

const clamp = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(n)));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (documentId, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.documentId === documentId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.documentId === documentId ? { ...i, quantity: clamp(i.quantity + quantity) } : i,
              ),
            };
          }
          return { items: [...state.items, { documentId, quantity: clamp(quantity) }] };
        }),
      setQuantity: (documentId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.documentId === documentId ? { ...i, quantity: clamp(quantity) } : i,
          ),
        })),
      remove: (documentId) =>
        set((state) => ({ items: state.items.filter((i) => i.documentId !== documentId) })),
      clear: () => set({ items: [] }),
    }),
    { name: "sweet-moment-cart", version: 1, skipHydration: true },
  ),
);

export function useCartCount() {
  return useCart((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
}

export function useCartHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const unsubscribe = useCart.persist.onFinishHydration(() => setHydrated(true));
    if (useCart.persist.hasHydrated()) setHydrated(true);
    return unsubscribe;
  }, []);

  return hydrated;
}