"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/lib/cart-store";
import QuantityStepper from "./QuantityStepper";

export default function AddToCart({ documentId, available }: { documentId: string; available: boolean }) {
  const t = useTranslations("Cart");
  const add = useCart((s) => s.add);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!available) {
    return (
      <button
        type="button"
        disabled
        className="flex h-15 cursor-not-allowed items-center justify-center rounded-full bg-cocoa-soft/30 px-8 text-lg font-semibold text-cocoa"
      >
        {t("unavailable")}
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <QuantityStepper
          value={quantity}
          onChange={(q) => {
            setQuantity(q);
            setAdded(false);
          }}
        />
        <button
          type="button"
          onClick={() => {
            add(documentId, quantity);
            setAdded(true);
          }}
          className="flex h-15 flex-1 items-center justify-center rounded-full bg-rose px-8 text-lg font-semibold text-white hover:brightness-95"
        >
          {t("add")}
        </button>
      </div>

      <p role="status" className="min-h-6 text-cocoa">
        {added && (
          <>
            {t("added")}{" "}
            <Link href="/cart" className="font-semibold text-rose underline underline-offset-4">
              {t("goToCart")}
            </Link>
          </>
        )}
      </p>
    </div>
  );
}