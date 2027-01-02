"use client";
import { useMemo, useRef, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/lib/cart-store";
import { resolveVariant, isVariantComplete } from "@/lib/variants";
import type { ProductDetail } from "@/lib/strapi";
import type { SelectedVariant } from "@/lib/cart-types";
import QuantityStepper from "./QuantityStepper";
import VariantPicker from "./VariantPicker";
import { BagIcon, CheckIcon } from "./icons";

export default function AddToCart({ product }: { product: ProductDetail }) {
  const t = useTranslations("Cart");
  const format = useFormatter();
  const add = useCart((s) => s.add);

  const [variant, setVariant] = useState<SelectedVariant[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [askToChoose, setAskToChoose] = useState(false);
  const picker = useRef<HTMLDivElement>(null);

  const resolved = useMemo(() => resolveVariant(product, variant), [product, variant]);
  const complete = isVariantComplete(product, variant);

  function handleSelect(groupId: number, optionId: number, groupName: string, label: string) {
    setVariant((prev) => [...prev.filter((v) => v.groupId !== groupId), { groupId, optionId, groupName, label }]);
    setAdded(false);
    setAskToChoose(false);
  }

  function handleAdd() {
    // On a phone the button is always on screen, so the options may be out of view: go to them
    if (!complete) {
      setAskToChoose(true);
      picker.current?.scrollIntoView({ block: "center" });
      return;
    }
    add(product.documentId, variant, quantity);
    setAdded(true);
  }

  const missing = product.variantGroups
    .filter((g) => !variant.some((v) => v.groupId === g.id))
    .map((g) => g.name)
    .join(", ");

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
    <div className="max-md:contents md:flex md:flex-col md:gap-5">
      {product.variantGroups.length > 0 && (
        <>
          <div ref={picker}>
            <VariantPicker groups={product.variantGroups} selected={variant} onSelect={handleSelect} />
          </div>
          <p className="font-semibold">
            {format.number(resolved.price, { style: "currency", currency: "CZK", maximumFractionDigits: 0 })}
          </p>
        </>
      )}

      {/* Phone: a bar fixed to the bottom of the screen. From md up: a normal part of the page.
          globals.css gives the footer extra space so the bar never covers it. */}
      <div
        data-buy-bar
        className="flex flex-col gap-3 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t max-md:border-line max-md:bg-milk max-md:px-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:pt-3 max-md:shadow-[0_-12px_32px_rgba(122,58,70,0.10)]"
      >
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
            onClick={handleAdd}
            className="flex h-15 min-w-0 flex-1 items-center justify-center gap-2.5 rounded-full bg-rose px-4 text-base font-semibold leading-tight text-white hover:brightness-95 sm:px-6 sm:text-lg"
          >
            <BagIcon className="shrink-0 max-sm:hidden" />
            {complete ? t("add") : t("choose")}
          </button>
        </div>

        <div role="status" className="max-md:order-first max-md:empty:hidden md:min-h-7">
          {askToChoose && <p className="font-medium text-rose">{t("chooseFirst", { groups: missing })}</p>}
          {added && (
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="flex size-6.5 items-center justify-center rounded-full bg-ribbon text-rose">
                <CheckIcon size={15} />
              </span>
              {t("added")}
              <Link href="/cart" className="font-semibold text-rose underline underline-offset-4">
                {t("goToCart")}
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
