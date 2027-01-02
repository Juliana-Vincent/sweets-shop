"use client";
import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart, useCartHydrated, type CartItem } from "@/lib/cart-store";
import type { CartProduct } from "@/lib/cart-types";
import { countItems, type OrderRules } from "@/lib/order-rules";
import { loadCartLines, type ResolvedCartLine } from "@/app/[locale]/cart/actions";
import QuantityStepper from "./QuantityStepper";

export default function CartView({ rules, hasSlots }: { rules: OrderRules; hasSlots: boolean }) {
  const t = useTranslations("Cart");
  const format = useFormatter();
  const locale = useLocale();
  const hydrated = useCartHydrated();

  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  
  const [lines, setLines] = useState<ResolvedCartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [, startTransition] = useTransition();

  const itemsKey = items.map((i) => i.lineId).sort().join(",");

  useEffect(() => {
    if (!hydrated) return;
    if (items.length === 0) {
      setLines([]);
      setLoaded(true);
      return;
    }
    startTransition(async () => {
      setLines(await loadCartLines(locale, useCart.getState().items));
      setLoaded(true);
    });
  }, [hydrated, itemsKey, locale]);

  const money = (value: number) =>
    format.number(value, { style: "currency", currency: "CZK", maximumFractionDigits: 0 });

  if (!hydrated || (itemsKey && !loaded)) {
    return <p className="py-16 text-cocoa-soft">{t("loading")}</p>;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 rounded-[36px] bg-milk px-6 py-20 text-center">
        <p className="font-display text-3xl">{t("empty")}</p>
        <Link
          href="/products"
          className="flex h-14 items-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
        >
          {t("browse")}
        </Link>
      </div>
    );
  }
  // Product info comes from the server (loaded once), but the quantity must come from the
  // live cart, so + / − show up immediately without asking the server again
  const liveItems = new Map(items.map((i) => [i.lineId, i]));
  const displayLines = lines.flatMap(({ line, product }) => {
    const item = liveItems.get(line.lineId);
    return item ? [{ item, product }] : []; // skip lines removed meanwhile
  }) satisfies { item: CartItem; product: CartProduct | null }[];

  const subtotal = displayLines.reduce(
    (sum, { item, product }) => (product?.available ? sum + product.price * item.quantity : sum),
    0,
  );
  const hasProblems = displayLines.some(({ product }) => !product || !product.available);
  const missingItems = Math.max(0, rules.minItems - countItems(items));

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {displayLines.map(({ item, product }) => (
          <li key={item.lineId} className="flex gap-4 py-5 md:gap-6">
            <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-full bg-ribbon md:h-32 md:w-24">
              {product?.image && (
                <Image
                  src={product.image.url}
                  alt={product.image.alt}
                  fill
                  sizes="96px"
                  className={`object-cover ${product.available ? "" : "opacity-50"}`}
                />
              )}
            </div>

            <div className="flex flex-1 flex-col gap-3">
              {product ? (
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div className="flex flex-col gap-0.5">
                    <Link href={`/products/${product.slug}`} className="font-display text-xl hover:text-rose md:text-2xl">
                      {product.name}
                    </Link>
                    <span className="text-sm text-cocoa-soft">
                      {t("each", { price: money(product.price) })}
                      {product.weight && `, ${product.weight}`}
                    </span>
                    {!product.available && (
                      <span className="mt-1 w-fit rounded-full bg-ribbon px-3 py-0.5 text-sm font-semibold">
                        {t("unavailable")}
                      </span>
                    )}
                  </div>
                  {product.available && (
                    <span className="font-semibold">{money(product.price * item.quantity)}</span>
                  )}
                </div>
              ) : (
                <p className="text-cocoa-soft">{t("missing")}</p>
              )}

              <div className="flex items-center gap-4">
                {product?.available && (
                  <QuantityStepper
                    size="sm"
                    value={item.quantity}
                    onChange={(q) => setQuantity(item.lineId, q)}
                  />
                )}
                <button
                  type="button"
                  onClick={() => remove(item.lineId)}
                  className="text-sm font-semibold text-rose underline-offset-4 hover:underline"
                >
                  {t("remove")}
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="flex flex-col gap-5 rounded-4xl bg-milk p-6 lg:sticky lg:top-28 md:p-8">
        <div className="flex items-baseline justify-between">
          <span className="text-lg">{t("subtotal")}</span>
          <span className="font-display text-3xl">{money(subtotal)}</span>
        </div>
        <div className="flex flex-col gap-1 text-sm text-cocoa-soft">
          {rules.deliveryPrice !== null && rules.deliveryPrice > 0 && (
            <p>{t("freeDelivery", { amount: money(rules.freeDeliveryOver) })}</p>
          )}
          <p>{hasSlots ? t("nextStep") : t("nextStepDay")}</p>
        </div>

        {hasProblems && (
          <p role="alert" className="rounded-2xl bg-ribbon px-4 py-3 text-sm font-medium">
            {t("fixItems")}
          </p>
        )}

        {!hasProblems && missingItems > 0 && (
          <p role="status" className="rounded-2xl bg-ribbon px-4 py-3 text-sm font-medium">
            {t("minItems", { min: rules.minItems, missing: missingItems })}
          </p>
        )}

        {hasProblems || missingItems > 0 ? (
          <button
            type="button"
            disabled
            className="flex h-14 cursor-not-allowed items-center justify-center rounded-full bg-cocoa-soft/30 px-8 font-semibold"
          >
            {t("checkout")}
          </button>
        ) : (
          <Link
            href="/checkout"
            className="flex h-14 items-center justify-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
          >
            {t("checkout")}
          </Link>
        )}
      </aside>
    </div>
  );
}