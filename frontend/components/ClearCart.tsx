"use client";
import { useEffect } from "react";
import { useCart } from "@/lib/cart-store";
import { clearCheckoutDraft } from "@/lib/checkout-draft";

export default function ClearCart() {
  useEffect(() => {
    clearCheckoutDraft(); // the order is done, forget the form too
    const clear = () => useCart.getState().clear();
    if (useCart.persist.hasHydrated()) clear();
    return useCart.persist.onFinishHydration(clear);
  }, []);

  return null;
}