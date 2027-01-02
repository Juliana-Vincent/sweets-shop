"use client";
import Image from "next/image";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart, useCartHydrated } from "@/lib/cart-store";
import { getPickupDates, type PickupRules } from "@/lib/pickup";
import { countItems, getDeliveryFee, type OrderRules } from "@/lib/order-rules";
import { loadCartLines, type ResolvedCartLine } from "@/app/[locale]/cart/actions";
import { placeOrder } from "@/app/[locale]/checkout/actions";
import { clearCheckoutDraft, readCheckoutDraft, saveCheckoutDraft } from "@/lib/checkout-draft";

type Props = {
  rules: PickupRules;
  orderRules: OrderRules;
  slots: string[];
  pickupAddress: string | null;
  paymentCancelled: boolean;
  defaults: { name: string; email: string; phone: string };
};

const inputClass =
  "h-14 w-full rounded-2xl border-[1.5px] border-line bg-milk px-4 text-base outline-none focus:border-rose aria-invalid:border-rose";

const selectArrow = `appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' fill='none' stroke='%234A2A22' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")] bg-[position:right_16px_center] bg-no-repeat pr-12`;

// Fields that can show an error, in the order they appear on the page
const FIELDS = [
  "name",
  "email",
  "phone",
  "deliveryMethod",
  "street",
  "city",
  "zip",
  "pickupDate",
  "pickupSlot",
  "paymentMethod",
  "note",
  "terms",
] as const;
type Field = (typeof FIELDS)[number];
// Field → key of its message under Checkout.errors
type FieldErrors = Partial<Record<Field, string>>;

const isField = (name: string): name is Field => (FIELDS as readonly string[]).includes(name);

// Same rules as the server (checkout/actions.ts); the server still checks again
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9 ()-]{9,20}$/;
const ZIP_RE = /^\d{3} ?\d{2}$/; // Czech postal code: 602 00 or 60200

function validate(fd: FormData, hasSlots: boolean): FieldErrors {
  const value = (name: string) => String(fd.get(name) ?? "").trim();
  const errors: FieldErrors = {};

  if (value("name").length < 2) errors.name = "name";

  const email = value("email");
  if (!email) errors.email = "emailRequired";
  else if (!EMAIL_RE.test(email)) errors.email = "email";

  const phone = value("phone");
  if (!phone) errors.phone = "phoneRequired";
  else if (!PHONE_RE.test(phone)) errors.phone = "phone";

  if (value("deliveryMethod") === "delivery") {
    if (value("street").length < 3) errors.street = "street";
    if (value("city").length < 2) errors.city = "city";
    if (!ZIP_RE.test(value("zip"))) errors.zip = "zip";
  }

  if (!value("pickupDate")) errors.pickupDate = "pickupDate";
  if (hasSlots && !value("pickupSlot")) errors.pickupSlot = "pickupSlot";
  if (value("note").length > 1000) errors.note = "note";
  if (fd.get("terms") !== "on") errors.terms = "terms";

  return errors;
}

// Move the cursor to the first wrong field and scroll it into view
function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
  const first = FIELDS.find((f) => errors[f]);
  if (!first) return;
  // Wait one frame, so the error text is on the page before a screen reader reads the field
  requestAnimationFrame(() => {
    const el = form.querySelector<HTMLElement>(`[name="${first}"]`);
    el?.focus({ preventScroll: true });
    (el?.closest("fieldset") ?? el)?.scrollIntoView({ block: "center" });
  });
}

export default function CheckoutForm({ rules, orderRules, slots, pickupAddress, paymentCancelled, defaults }: Props) {
  const t = useTranslations("Checkout");
  const format = useFormatter();
  const locale = useLocale();
  const router = useRouter();
  const hydrated = useCartHydrated();

  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);

  const [lines, setLines] = useState<ResolvedCartLine[] | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [placed, setPlaced] = useState(false);
  // What the customer typed before (e.g. before switching language). Read once, on the first render.
  const [draft] = useState(readCheckoutDraft);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "on_pickup">(draft.paymentMethod ?? "card");
  const canDeliver = orderRules.deliveryPrice !== null;
  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "delivery">(
    canDeliver && draft.deliveryMethod === "delivery" ? "delivery" : "pickup",
  );
  const isDelivery = deliveryMethod === "delivery";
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

  const isInvalid = (name: Field) => Boolean(fieldErrors[name]);
  const aria = (name: Field) => ({
    "aria-invalid": isInvalid(name) || undefined,
    "aria-describedby": isInvalid(name) ? `${name}-error` : undefined,
  });
  const errorText = (name: Field) =>
    isInvalid(name) ? (
      <p id={`${name}-error`} className="text-sm font-medium text-rose">
        {t(`errors.${fieldErrors[name]}`)}
      </p>
    ) : null;

  // Runs on every change in the form
  function onFormChange(event: React.FormEvent<HTMLFormElement>) {
    saveCheckoutDraft(event.currentTarget);

    // Hide a field's error as soon as the customer starts fixing it
    const name = (event.target as HTMLInputElement).name;
    if (!isField(name) || !fieldErrors[name]) return;
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);

    const errors = validate(fd, slots.length > 0);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("invalid");
      focusFirstError(form, errors);
      return;
    }

    setFieldErrors({});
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
        deliveryMethod,
        street: String(fd.get("street") ?? ""),
        city: String(fd.get("city") ?? ""),
        zip: String(fd.get("zip") ?? ""),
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
        clearCheckoutDraft(); // for card payments this happens on the success page instead
        router.replace({ pathname: "/checkout/success", query: { order: result.orderNumber } });
        return;
      }

      // The server found a problem the browser couldn't know about (e.g. the day got fully booked)
      const serverErrors: FieldErrors = Object.fromEntries(
        (result.fields ?? []).filter(isField).map((f) => [f, f]),
      );
      setFieldErrors(serverErrors);
      // "invalid" without a field we can highlight would leave the customer with no hint
      setFormError(result.error === "invalid" && Object.keys(serverErrors).length === 0 ? "generic" : result.error);
      focusFirstError(form, serverErrors);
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

  const itemCount = countItems(items);
  if (itemCount < orderRules.minItems) {
    return (
      <div className="flex flex-col items-center gap-6 rounded-[36px] bg-milk px-6 py-20 text-center">
        <p className="font-display text-3xl text-balance">{t("errors.minItems", { min: orderRules.minItems })}</p>
        <Link
          href="/cart"
          className="flex h-14 items-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
        >
          {t("backToCart")}
        </Link>
      </div>
    );
  }

  const errorCount = Object.keys(fieldErrors).length;
  const formMessage =
    formError === "invalid"
      ? errorCount > 0
        ? t("errors.invalidCount", { count: errorCount })
        : null // everything fixed, nothing to say
      : formError
        ? t(`errors.${formError}`, { min: orderRules.minItems })
        : null;

  const subtotal = view.reduce((sum, { item, product }) => sum + (product?.price ?? 0) * item.quantity, 0);
  const deliveryFee = getDeliveryFee(orderRules, subtotal);
  const total = subtotal + (isDelivery ? deliveryFee : 0);

  return (
    <form onSubmit={onSubmit} onChange={onFormChange} noValidate className="relative grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
      <div className="flex flex-col gap-10">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 font-display text-3xl">{t("contact")}</legend>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="font-medium">{t("name")}</label>
            <input id="name" name="name" autoComplete="name" required maxLength={100} defaultValue={draft.name ?? defaults.name} className={inputClass} {...aria("name")} />
            {errorText("name")}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="font-medium">{t("email")}</label>
              <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} defaultValue={draft.email ?? defaults.email} className={inputClass} {...aria("email")} />
              {errorText("email")}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phone" className="font-medium">{t("phone")}</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={20} defaultValue={draft.phone ?? defaults.phone} className={inputClass} {...aria("phone")} />
              {errorText("phone")}
            </div>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-5">
          <legend className="mb-4 font-display text-3xl">{canDeliver ? t("fulfilment") : t("pickup")}</legend>

          {canDeliver && (
            <div className="flex flex-col gap-3">
              {(
                [
                  ["pickup", t("methodPickup"), t("free")],
                  [
                    "delivery",
                    t("methodDelivery"),
                    deliveryFee === 0
                      ? t("free")
                      : t("deliveryHint", { price: money(deliveryFee), amount: money(orderRules.freeDeliveryOver) }),
                  ],
                ] as const
              ).map(([value, label, hint]) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] border-line bg-milk p-4 has-checked:border-rose has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rose"
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value={value}
                    checked={deliveryMethod === value}
                    onChange={() => setDeliveryMethod(value)}
                    className="size-5 shrink-0 accent-rose"
                  />
                  <span className="flex flex-col">
                    <span className="font-semibold">{label}</span>
                    <span className="text-sm text-cocoa-soft">{hint}</span>
                  </span>
                </label>
              ))}
              {errorText("deliveryMethod")}

              {/* Hidden, not removed, so a typed address survives switching to pickup and back */}
              <div hidden={!isDelivery} className="mt-2 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="street" className="font-medium">{t("street")}</label>
                  <input id="street" name="street" autoComplete="street-address" maxLength={150} defaultValue={draft.street ?? ""} className={inputClass} {...aria("street")} />
                  {errorText("street")}
                </div>
                <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="city" className="font-medium">{t("city")}</label>
                  <input id="city" name="city" autoComplete="address-level2" maxLength={100} defaultValue={draft.city ?? ""} className={inputClass} {...aria("city")} />
                  {errorText("city")}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="zip" className="font-medium">{t("zip")}</label>
                  <input id="zip" name="zip" autoComplete="postal-code" inputMode="numeric" maxLength={10} defaultValue={draft.zip ?? ""} className={inputClass} {...aria("zip")} />
                  {errorText("zip")}
                </div>
                </div>
              </div>
            </div>
          )}

          {!isDelivery && pickupAddress && (
            <p className="rounded-2xl bg-milk px-4 py-3 text-cocoa-soft">
              {t("pickupAt", { address: pickupAddress })}
            </p>
          )}

          {dates.length === 0 ? (
            <p role="alert" className="rounded-2xl bg-ribbon px-4 py-3 font-medium">{t("noDates")}</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pickupDate" className="font-medium">{isDelivery ? t("deliveryDate") : t("date")}</label>
              <select
                id="pickupDate"
                name="pickupDate"
                required
                // a saved day only if it can still be picked
                defaultValue={draft.pickupDate && dates.includes(draft.pickupDate) ? draft.pickupDate : ""}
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

          {/* No times set up in Strapi → no heading and nothing to choose */}
          {slots.length > 0 && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 font-medium">{isDelivery ? t("deliverySlot") : t("slot")}</legend>
              <div className="flex flex-wrap gap-2">
                {slots.map((slot) => (
                  <label
                    key={slot}
                    className="flex h-11 cursor-pointer items-center rounded-full border-[1.5px] border-line bg-milk px-5 font-semibold has-checked:border-cocoa has-checked:bg-cocoa has-checked:text-milk has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rose"
                  >
                    <input
                      type="radio"
                      name="pickupSlot"
                      value={slot}
                      required
                      defaultChecked={draft.pickupSlot === slot}
                      className="sr-only"
                      {...aria("pickupSlot")}
                    />
                    {slot}
                  </label>
                ))}
              </div>
              {errorText("pickupSlot")}
            </fieldset>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-4 font-display text-3xl">{t("paymentMethod")}</legend>

          {(
            [
              ["card", t("payCard"), t("payCardHint")],
              [
                "on_pickup",
                isDelivery ? t("payOnDelivery") : t("payOnPickup"),
                isDelivery ? t("payOnDeliveryHint") : t("payOnPickupHint"),
              ],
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
                className="size-5 shrink-0 accent-rose"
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
            defaultValue={draft.note ?? ""}
            className="w-full rounded-2xl border-[1.5px] border-line bg-milk p-4 outline-none focus:border-rose"
            {...aria("note")}
          />
          {errorText("note")}
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="terms" required className="mt-1 size-5 shrink-0 accent-rose" {...aria("terms")} />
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
            <input type="checkbox" name="marketing" className="mt-1 size-5 shrink-0 accent-rose" />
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

        {isDelivery && (
          <div className="flex items-baseline justify-between border-t border-line pt-4">
            <span>{t("delivery")}</span>
            <span className="font-semibold">{deliveryFee === 0 ? t("free") : money(deliveryFee)}</span>
          </div>
        )}

        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-lg">{t("total")}</span>
          <span className="font-display text-3xl">{money(total)}</span>
        </div>

        {paymentCancelled && !formError && (
          <p role="alert" className="rounded-2xl bg-ribbon px-4 py-3 text-sm font-medium">
            {t("cancelled")}
          </p>
        )}

        {formMessage && (
          <p role="alert" className="rounded-2xl bg-ribbon px-4 py-3 text-sm font-medium">
            {formMessage}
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