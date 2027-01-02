"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/lib/cart-store";
import { CheckIcon, PlusIcon } from "./icons";

type Props = {
  documentId: string;
  name: string;
  slug: string;
  hasVariants: boolean;
  // With a label it's a wide button, without one a round "+"
  label?: string;
  className?: string;
};

export default function QuickAdd({ documentId, name, slug, hasVariants, label, className = "" }: Props) {
  const t = useTranslations("Catalog");
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(0); // counts clicks, so each one restarts the timer

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  const style = `flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-rose font-semibold text-white transition hover:brightness-95 active:scale-95 ${
    label ? "px-4.5 text-[15px]" : "w-11 md:size-12"
  } ${className}`;

  // A product with options (flavour, size…) can't go straight to the cart: choose on its page
  if (hasVariants) {
    return (
      <Link href={`/products/${slug}`} aria-label={t("quickChoose", { name })} className={style}>
        {label ?? <PlusIcon />}
      </Link>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label={t("quickAdd", { name })}
        onClick={() => {
          add(documentId, []);
          setAdded((n) => n + 1);
        }}
        className={style}
      >
        {added ? <CheckIcon /> : <PlusIcon />}
        {label}
      </button>
      <span role="status" className="sr-only">
        {added ? t("added", { name }) : ""}
      </span>
    </>
  );
}
