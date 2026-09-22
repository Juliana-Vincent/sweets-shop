"use client";
import Image from "next/image";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart, useCartHydrated } from "@/lib/cart-store";
import { getPickupDates, type PickupRules } from "@/lib/pickup";
import { loadCartLines, type ResolvedCartLine } from "@/app/[locale]/cart/actions";
import { placeOrder } from "@/app/[locale]/checkout/actions";

type Props = {
  rules: PickupRules;
  slots: string[];
  pickupAddress: string | null;
  paymentCancelled: boolean;
  defaults: { name: string; email: string; phone: string };
};

const inputClass =
  "h-14 w-full rounded-2xl border-[1.5px] border-line bg-milk px-4 text-base outline-none focus:border-rose aria-invalid:border-rose";

const selectArrow = `appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' fill='none' stroke='%234A2A22' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")] bg-[position:right_16px_center] bg-no-repeat pr-12`;

export default function CheckoutForm({ rules, slots, pickupAddress, paymentCancelled, defaults }: Props) {
  const t = useTranslations("Checkout");
  const format = useFormatter();
  const locale = useLocale();
  const router = useRouter();
  const hydrated = useCartHydrated();

  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);

  const [lines, setLines] = useState<ResolvedCartLine[] | null>(null);
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [placed, setPlaced] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "on_pickup">("card");
  const [pending, startTransition] = useTransition();

  // Reload only when lines are added or removed, not when quantities change
  const linesKey = items.map((i) => i.lineId).sort().join(",");

  useEffect(() => {
    if (!hydrated || !linesKey) return;
    let cancelled = false;

    loadCartLines(locale, useCart.getState().items).then((result) => {
      if (!cancelled) setLines(result);
    });

    return () => {
      cancelled = true;
    };
  }, [hydrated, linesKey, locale]);

  // Pair current quantities with the loaded product data
  const view = useMemo(() => {
    const byLine = new Map((lines ?? []).map((l) => [l.line.lineId, l.product]));
    return items.map((item) => ({ item, product: byLine.get(item.lineId) ?? null }));
  }, [items, lines]);

  const leadTime = Math.max(0, ...view.map(({ product }) => product?.leadTimeDays ?? 0));
  const dates = useMemo(() => getPickupDates(rules, leadTime), [rules, leadTime]);

  const money = (value: number) =>
    format.number(value, { style: "currency", currency: "CZK", maximumFractionDigits: 0 });

  const dateLabel = (date: string) =>
    format.dateTime(new Date(`${date}T12:00:00Z`), {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Europe/Prague",
    });

  const isInvalid = (name: string) => fieldErrors.includes(name);
  const aria = (name: string) => ({
    "aria-invalid": isInvalid(name) || undefined,
    "aria-describedby": isInvalid(name) ? `${name}-error` : undefined,
  });
  const errorText = (name: string) =>
    isInvalid(name) ? (
      <p id={`${name}-error`} className="text-sm font-medium text-rose">
        {t(`errors.${name}`)}
      </p>
    ) : null;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    setFieldErrors([]);
    setFormError(null);

    startTransition(async () => {
      const result = await placeOrder({
        locale,
        items: items.map(({ documentId, variant, quantity }) => ({ documentId, variant, quantity })),
        name: String(fd.get("name") ?? ""),
        email: String(fd.get("email") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        pickupDate: String(fd.get("pickupDate") ?? ""),
        pickupSlot: String(fd.get("pickupSlot") ?? ""),
        note: String(fd.get("note") ?? ""),
        paymentMethod,
        terms: fd.get("terms") === "on",
        marketing: fd.get("marketing") === "on",
        website: String(fd.get("website") ?? ""),
      });

      if (result.ok) {
        setPlaced(true);

        if (result.redirectUrl) {
          // Card: the cart stays until payment succeeds
          window.location.assign(result.redirectUrl);
          return;
        }

        clear();
        router.replace({ pathname: "/checkout/success", query: { order: result.orderNumber } });
        return;
      }

      setFieldErrors(result.fields ?? []);
      setFormError(result.error);
    });
  }

  if (placed) {
    return (
      <p className="py-16 text-cocoa-soft">
        {paymentMethod === "card" ? t("redirecting") : t("submitting")}
      </p>
    );
  }

  if (!hydrated || (linesKey && !lines)) {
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

  if (view.some(({ product }) => !product?.available)) {
    return (
      <div className="flex flex-col items-center gap-6 rounded-[36px] bg-milk px-6 py-20 text-center">
        <p className="font-display text-3xl">{t("fixCart")}</p>
        <Link
          href="/cart"
          className="flex h-14 items-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
        >
          {t("backToCart")}
        </Link>
      </div>
    );
  }

  const total = view.reduce((sum, { item, product }) => sum + (product?.price ?? 0) * item.quantity, 0);

  return (
    <form onSubmit={onSubmit} className="relative grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
      <div className="flex flex-col gap-10">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 font-display text-3xl">{t("contact")}</legend>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="font-medium">{t("name")}</label>
            <input id="name" name="name" autoComplete="name" required maxLength={100} defaultValue={defaults.name} className={inputClass} {...aria("name")} />
            {errorText("name")}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="font-medium">{t("email")}</label>
              <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} defaultValue={defaults.email} className={inputClass} {...aria("email")} />
              {errorText("email")}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phone" className="font-medium">{t("phone")}</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={20} defaultValue={defaults.phone} className={inputClass} {...aria("phone")} />
              {errorText("phone")}
            </div>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-5">
          <legend className="mb-4 font-display text-3xl">{t("pickup")}</legend>

          {pickupAddress && (
            <p className="rounded-2xl bg-milk px-4 py-3 text-cocoa-soft">
              {t("pickupAt", { address: pickupAddress })}
            </p>
          )}

          {dates.length === 0 ? (
            <p role="alert" className="rounded-2xl bg-ribbon px-4 py-3 font-medium">{t("noDates")}</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pickupDate" className="font-medium">{t("date")}</label>
              <select
                id="pickupDate"
                name="pickupDate"
                required
                defaultValue=""
                className={`${inputClass} ${selectArrow}`}
                {...aria("pickupDate")}
              >
                <option value="" disabled>{t("datePlaceholder")}</option>
                {dates.map((date) => (
                  <option key={date} value={date}>{dateLabel(date)}</option>
                ))}
              </select>
              {errorText("pickupDate")}
            </div>
          )}

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 font-medium">{t("slot")}</legend>
            <div className="flex flex-wrap gap-2">
              {slots.map((slot) => (
                <label
                  key={slot}
                  className="flex h-11 cursor-pointer items-center rounded-full border-[1.5px] border-line bg-milk px-5 font-semibold has-checked:border-cocoa has-checked:bg-cocoa has-checked:text-milk has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rose"
                >
                  <input type="radio" name="pickupSlot" value={slot} required className="sr-only" />
                  {slot}
                </label>
              ))}
            </div>
            {errorText("pickupSlot")}
          </fieldset>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-4 font-display text-3xl">{t("paymentMethod")}</legend>

          {(
            [
              ["card", t("payCard"), t("payCardHint")],
              ["on_pickup", t("payOnPickup"), t("payOnPickupHint")],
            ] as const
          ).map(([value, label, hint]) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] border-line bg-milk p-4 has-checked:border-rose has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rose"
            >
              <input
                type="radio"
                name="paymentMethod"
                value={value}
                checked={paymentMethod === value}
                onChange={() => setPaymentMethod(value)}
                className="size-5 accent-rose"
              />
              <span className="flex flex-col">
                <span className="font-semibold">{label}</span>
                <span className="text-sm text-cocoa-soft">{hint}</span>
              </span>
            </label>
          ))}

          {errorText("paymentMethod")}
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="note" className="font-medium">{t("note")}</label>
          <textarea
            id="note"
            name="note"
            rows={4}
            maxLength={1000}
            className="w-full rounded-2xl border-[1.5px] border-line bg-milk p-4 outline-none focus:border-rose"
            {...aria("note")}
          />
          {errorText("note")}
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="terms" required className="mt-1 size-5 accent-rose" {...aria("terms")} />
            <span>
              {t.rich("terms", {
                link: (chunks) => (
                  <Link href="/terms" className="font-semibold text-rose underline underline-offset-4">
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>
          {errorText("terms")}

          <label className="flex items-start gap-3">
            <input type="checkbox" name="marketing" className="mt-1 size-5 accent-rose" />
            <span>{t("marketing")}</span>
          </label>
        </div>

        {/* Honeypot against bots, hidden from people */}
        <div
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}
        >
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <aside className="flex flex-col gap-5 rounded-4xl bg-milk p-6 md:p-8 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl">{t("summary")}</h2>

        <ul className="flex flex-col gap-4">
          {view.map(({ item, product }) =>
            product ? (
              <li key={item.lineId} className="flex items-center gap-3">
                <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-full bg-ribbon">
                  {product.image && <Image src={product.image.url} alt="" fill sizes="48px" className="object-cover" />}
                </div>
                <span className="flex-1">
                  {product.name} <span className="text-cocoa-soft">× {item.quantity}</span>
                </span>
                <span className="font-semibold">{money(product.price * item.quantity)}</span>
              </li>
            ) : null,
          )}
        </ul>

        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-lg">{t("total")}</span>
          <span className="font-display text-3xl">{money(total)}</span>
        </div>

        {paymentCancelled && !formError && (
          <p role="alert" className="rounded-2xl bg-ribbon px-4 py-3 text-sm font-medium">
            {t("cancelled")}
          </p>
        )}

        {formError && (
          <p role="alert" className="rounded-2xl bg-ribbon px-4 py-3 text-sm font-medium">
            {t(`errors.${formError}`)}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || dates.length === 0}
          className="flex h-14 items-center justify-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? t("submitting") : paymentMethod === "card" ? t("submitCard") : t("submit")}
        </button>
      </aside>
    </form>
  );
}