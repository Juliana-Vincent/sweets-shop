import type { ShopSettings } from "./strapi";

// Used by the cart, the checkout form AND the server, so all three always agree.
// Set in Strapi → ShopSetting; the numbers here apply while a field is empty.
const DEFAULT_MIN_ITEMS = 5;
const DEFAULT_FREE_DELIVERY_OVER = 500;

export type OrderRules = {
  minItems: number; // pieces in total, not different products
  deliveryPrice: number | null; // null = delivery isn't offered
  freeDeliveryOver: number;
};

export function toOrderRules(s: ShopSettings | null): OrderRules {
  return {
    minItems: s?.minOrderItems ?? DEFAULT_MIN_ITEMS,
    deliveryPrice: s?.deliveryPrice != null ? Number(s.deliveryPrice) : null,
    freeDeliveryOver: s?.freeDeliveryOver != null ? Number(s.freeDeliveryOver) : DEFAULT_FREE_DELIVERY_OVER,
  };
}

// "Over 500" means more than 500: an order for exactly 500 still pays for delivery
export function getDeliveryFee(rules: OrderRules, subtotal: number) {
  return subtotal > rules.freeDeliveryOver ? 0 : (rules.deliveryPrice ?? 0);
}

export const countItems = (items: { quantity: number }[]) => items.reduce((sum, i) => sum + i.quantity, 0);

// Pickup times from Strapi; empty ones don't count
export const toSlots = (s: ShopSettings | null) =>
  (s?.pickupSlots ?? []).map((slot) => slot.label?.trim()).filter((label): label is string => Boolean(label));
