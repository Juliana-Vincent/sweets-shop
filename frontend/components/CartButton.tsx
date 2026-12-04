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
      className="flex h-11 items-center gap-3.5 rounded-full bg-rose pl-3 pr-3 font-semibold text-white hover:brightness-95 sm:pl-5"
    >
      <svg className="sm:hidden" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="18" cy="20" r="1.4" />
        <path d="M2.5 3.5h2.6l2.3 10.8a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 7.5H5.9" />
      </svg>
      <span className="hidden sm:inline">{t("cart")}</span>
      <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-milk px-2 text-sm text-rose">
        {count}
      </span>
    </Link>
  );
}