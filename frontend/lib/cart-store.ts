import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SelectedVariant } from "./cart-types";

export const MAX_QTY = 20;

export type CartItem = {
  lineId: string; 
  documentId: string;
  variant: SelectedVariant[];
  quantity: number;
};

function makeLineId(documentId: string, variant: SelectedVariant[]) {
  if (variant.length === 0) return documentId;
  const key = [...variant].sort((a, b) => a.groupId - b.groupId).map((v) => v.optionId).join("-");
  return `${documentId}::${key}`;
}

type CartState = {
  items: CartItem[];
  add: (documentId: string, variant: SelectedVariant[], quantity?: number) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  remove: (lineId: string) => void;
  clear: () => void;
};

const clamp = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(n)));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (documentId, variant, quantity = 1) =>
        set((state) => {
          const lineId = makeLineId(documentId, variant);
          const existing = state.items.find((i) => i.lineId === lineId);

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.lineId === lineId ? { ...i, quantity: clamp(i.quantity + quantity) } : i,
              ),
            };
          }

          return { items: [...state.items, { lineId, documentId, variant, quantity: clamp(quantity) }] };
        }),
      setQuantity: (lineId, quantity) =>
        set((state) => ({
          items: state.items.map((i) => (i.lineId === lineId ? { ...i, quantity: clamp(quantity) } : i)),
        })),
      remove: (lineId) => set((state) => ({ items: state.items.filter((i) => i.lineId !== lineId) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "sweet-moment-cart",
      version: 2,
      skipHydration: true,
      migrate: (persisted, version) => {
        const state = persisted as { items?: unknown[] } | undefined;
        const oldItems = Array.isArray(state?.items) ? state.items : [];

        if (version < 2) {
          const items = oldItems
            .filter(
              (i): i is { documentId: string; quantity: number } =>
                typeof i === "object" &&
                i !== null &&
                typeof (i as { documentId?: unknown }).documentId === "string" &&
                typeof (i as { quantity?: unknown }).quantity === "number",
            )
            .map((i) => ({
              lineId: i.documentId,
              documentId: i.documentId,
              variant: [],
              quantity: clamp(i.quantity),
            }));
          return { items } as unknown as CartState;
        }

        return persisted as CartState;
      },
    },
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