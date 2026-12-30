"use client";
import { useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/lib/cart-store";
import { resolveVariant, isVariantComplete } from "@/lib/variants";
import type { ProductDetail } from "@/lib/strapi";
import type { SelectedVariant } from "@/lib/cart-types";
import QuantityStepper from "./QuantityStepper";
import VariantPicker from "./VariantPicker";

export default function AddToCart({ product }: { product: ProductDetail }) {
  const t = useTranslations("Cart");
  const format = useFormatter();
  const add = useCart((s) => s.add);

  const [variant, setVariant] = useState<SelectedVariant[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const resolved = useMemo(() => resolveVariant(product, variant), [product, variant]);
  const complete = isVariantComplete(product, variant);

  function handleSelect(groupId: number, optionId: number, groupName: string, label: string) {
    setVariant((prev) => [...prev.filter((v) => v.groupId !== groupId), { groupId, optionId, groupName, label }]);
    setAdded(false);
  }

  if (!resolved.available) {
    return (
      <div className="flex flex-col gap-5">
        <VariantPicker groups={product.variantGroups} selected={variant} onSelect={handleSelect} />
        <button
          type="button"
          disabled
          className="flex h-15 cursor-not-allowed items-center justify-center rounded-full bg-cocoa-soft/30 px-8 text-lg font-semibold text-cocoa"
        >
          {t("unavailable")}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <VariantPicker groups={product.variantGroups} selected={variant} onSelect={handleSelect} />

      {product.variantGroups.length > 0 && (
        <p className="font-semibold">
          {format.number(resolved.price, { style: "currency", currency: "CZK", maximumFractionDigits: 0 })}
        </p>
      )}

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
            disabled={!complete}
            onClick={() => {
              add(product.documentId, variant, quantity);
              setAdded(true);
            }}
            className="flex h-15 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-lg font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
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
    </div>
  );
}