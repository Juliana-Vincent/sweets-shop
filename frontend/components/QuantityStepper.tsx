"use client";
import { useTranslations } from "next-intl";
import { MAX_QTY } from "@/lib/cart-store";

type Props = {
  value: number;
  onChange: (value: number) => void;
  size?: "sm" | "lg";
};

export default function QuantityStepper({ value, onChange, size = "lg" }: Props) {
  const t = useTranslations("Cart");
  const height = size === "lg" ? "h-15" : "h-11";

  return (
    <div className={`flex ${height} items-center rounded-full border-[1.5px] border-line bg-milk px-1`}>
      <button
        type="button"
        aria-label={t("decrease")}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className="flex size-10 items-center justify-center rounded-full text-xl hover:bg-ribbon disabled:opacity-40 disabled:hover:bg-transparent"
      >
        −
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-semibold">
        {value}
      </span>
      <button
        type="button"
        aria-label={t("increase")}
        disabled={value >= MAX_QTY}
        onClick={() => onChange(value + 1)}
        className="flex size-10 items-center justify-center rounded-full text-xl hover:bg-ribbon disabled:opacity-40 disabled:hover:bg-transparent"
      >
        +
      </button>
    </div>
  );
}