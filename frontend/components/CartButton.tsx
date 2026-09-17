"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCartCount } from "@/lib/cart-store";

export default function CartButton() {
  const t = useTranslations("Header");
  const count = useCartCount();

  return (
    <Link
      href="/cart"
      aria-label={t("cartWithCount", { count })}
      className="flex h-11 items-center gap-2.5 rounded-full bg-rose pl-5 pr-2 font-semibold text-white hover:brightness-95"
    >
      <span>{t("cart")}</span>
      <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-milk px-2 text-sm text-rose">
        {count}
      </span>
    </Link>
  );
}