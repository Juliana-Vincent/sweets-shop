import { redirect, Link } from "@/i18n/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { getUser } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/orders";
import LogoutButton from "@/components/LogoutButton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Account" });
  return { title: `${t("title")} | Sweet Moment`, robots: { index: false } };
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const maybeUser = await getUser();
  if (!maybeUser) redirect({ href: "/login", locale });

  const user = maybeUser!;
  const t = await getTranslations("Account");
  const format = await getFormatter();
  const orders = await getOrdersForUser(user.id);

  const money = (v: number) =>
    format.number(v, { style: "currency", currency: "CZK", maximumFractionDigits: 0 });
  const day = (d: string) =>
    format.dateTime(new Date(`${d}T12:00:00Z`), {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Europe/Prague",
    });

  return (
    <div className="mx-auto max-w-225 px-6 pb-24 pt-10 md:px-12 md:pt-16">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-5xl leading-none tracking-tight md:text-6xl">{t("title")}</h1>
        <LogoutButton />
      </div>

      <dl className="grid gap-4 rounded-4xl bg-milk p-6 md:grid-cols-3 md:p-8">
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-cocoa-soft">{t("name")}</dt>
          <dd className="font-medium">{user.fullName ?? "—"}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-cocoa-soft">{t("email")}</dt>
          <dd className="font-medium break-all">{user.email}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-cocoa-soft">{t("phone")}</dt>
          <dd className="font-medium">{user.phone ?? "—"}</dd>
        </div>
      </dl>

      <h2 className="mb-6 mt-14 font-display text-3xl md:text-4xl">{t("orders")}</h2>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-6 rounded-4xl bg-milk px-6 py-16 text-center">
          <p className="text-cocoa-soft">{t("noOrders")}</p>
          <Link
            href="/products"
            className="flex h-14 items-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
          >
            {t("browse")}
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {orders.map((order) => {
            const isDelivery = order.deliveryMethod === "delivery";
            const statusLabel =
              isDelivery && (order.orderStatus === "ready" || order.orderStatus === "completed")
                ? t(`statusDelivery.${order.orderStatus}`)
                : t(`status.${order.orderStatus}`);

            return (
            <li key={order.documentId} className="rounded-[28px] bg-milk p-6">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="flex flex-col gap-1">
                  <span className="font-display text-2xl">{order.orderNumber}</span>
                  <span className="text-sm text-cocoa-soft">
                    {day(order.pickupDate)}
                    {order.pickupSlot ? `, ${order.pickupSlot}` : ""}
                  </span>
                </div>
                <span className="rounded-full bg-ribbon px-4 py-1 text-sm font-semibold">
                  {statusLabel}
                </span>
              </div>

              <ul className="flex flex-col gap-1 border-t border-line pt-4 text-cocoa-soft">
                {order.items.map((item, i) => (
                  <li key={i} className="flex justify-between gap-4">
                    <span>
                      {item.productName}
                      {item.variantLabel ? ` — ${item.variantLabel}` : ""} × {item.quantity}
                    </span>
                    <span className="whitespace-nowrap">{money(item.lineTotal)}</span>
                  </li>
                ))}
                {isDelivery && (
                  <li className="flex justify-between gap-4">
                    <span>{t("delivery")}</span>
                    <span className="whitespace-nowrap">{order.deliveryFee ? money(order.deliveryFee) : t("free")}</span>
                  </li>
                )}
              </ul>

              <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4">
                <span className="text-sm text-cocoa-soft">
                  {t(`payment.${order.paymentStatus}`)} · {isDelivery && order.paymentMethod === "on_pickup" ? t("method.on_delivery") : t(`method.${order.paymentMethod}`)}
                </span>
                <span className="font-semibold">{money(order.total)}</span>
              </div>
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}