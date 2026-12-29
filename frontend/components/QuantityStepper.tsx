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
  const height = size === "lg" ? "h-15" : "h-12";

  // The buttons fill the pill's height (h-full + aspect-square), and p-1 leaves the same
  // small gap on every side, so the circles sit evenly at the edges
  const button =
    "flex aspect-square h-full items-center justify-center rounded-full bg-ribbon/50 text-xl transition-colors hover:bg-ribbon disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ribbon/50";

  return (
    <div className={`flex ${height} items-center gap-1 rounded-full border-[1.5px] border-line bg-milk p-1`}>
      <button
        type="button"
        aria-label={t("decrease")}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        −
      </button>
      <span aria-live="polite" className="min-w-9 text-center font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label={t("increase")}
        disabled={value >= MAX_QTY}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        +
      </button>
    </div>
  );
}
