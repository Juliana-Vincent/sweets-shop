"use client";
import { useEffect } from "react";
import { useCart } from "@/lib/cart-store";

export default function ClearCart() {
  useEffect(() => {
    const clear = () => useCart.getState().clear();
    if (useCart.persist.hasHydrated()) clear();
    return useCart.persist.onFinishHydration(clear);
  }, []);

  return null;
}