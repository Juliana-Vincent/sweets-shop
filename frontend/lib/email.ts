import "server-only";
import { Resend } from "resend";
import { getFormatter, getTranslations } from "next-intl/server";
import type { NewOrder } from "./orders";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM!;
const OWNER = process.env.OWNER_EMAIL!;
const STRAPI_URL = process.env.STRAPI_URL!;

export type OrderEmail = NewOrder & { orderNumber: string; pickupAddress: string | null };

// Customer-typed text must never become HTML
function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function helpers(locale: string) {
  const format = await getFormatter({ locale });
  return {
    money: (v: number) =>
      format.number(v, { style: "currency", currency: "CZK", maximumFractionDigits: 0 }),
    date: (d: string) =>
      format.dateTime(new Date(`${d}T12:00:00Z`), {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "Europe/Prague",
      }),
  };
}

function layout(title: string, body: string) {
  return `<!doctype html>
<html>
<body style="margin:0;padding:0;background:#F9EAE3;font-family:Helvetica,Arial,sans-serif;color:#4A2A22;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F9EAE3;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFF8F5;border-radius:24px;padding:32px;">
        <tr><td>
          <p style="margin:0 0 4px;font-family:Georgia,serif;font-size:28px;color:#4A2A22;">Sweet Moment</p>
          <h1 style="margin:0 0 24px;font-family:Georgia,serif;font-size:24px;font-weight:normal;color:#A3475A;">${title}</h1>
          ${body}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// "Free" or the price; null for pickup orders, which have no delivery line
const feeText = (order: OrderEmail, money: (v: number) => string, free: string) =>
  order.deliveryMethod === "delivery" ? (order.deliveryFee > 0 ? money(order.deliveryFee) : free) : null;

// "Friday 8 January, 14:00–16:00", or just the day when there are no times
const whenText = (order: OrderEmail, date: (d: string) => string) =>
  [date(order.pickupDate), order.pickupSlot].filter(Boolean).join(", ");

function itemsTable(
  order: OrderEmail,
  money: (v: number) => string,
  labels: { total: string; delivery: string; free: string },
) {
  const fee = feeText(order, money, labels.free);
  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #EACFC6;">
          ${esc(i.productName)}${i.variantLabel ? ` — ${esc(i.variantLabel)}` : ""} × ${i.quantity}
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #EACFC6;text-align:right;white-space:nowrap;">${money(i.lineTotal)}</td>
      </tr>`,
    )
    .join("");

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;font-size:16px;">
    ${rows}
    ${
      fee
        ? `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #EACFC6;">${esc(labels.delivery)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #EACFC6;text-align:right;white-space:nowrap;">${esc(fee)}</td>
      </tr>`
        : ""
    }
    <tr>
      <td style="padding:12px 0 0;font-weight:bold;">${esc(labels.total)}</td>
      <td style="padding:12px 0 0;text-align:right;font-weight:bold;white-space:nowrap;">${money(order.total)}</td>
    </tr>
  </table>`;
}

const p = (text: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.5;">${text}</p>`;

export async function sendOrderConfirmation(order: OrderEmail) {
  const locale = order.customerLocale;
  const t = await getTranslations({ locale, namespace: "Email.customer" });
  const { money, date } = await helpers(locale);
  const when = whenText(order, date);
  const isDelivery = order.deliveryMethod === "delivery";
  const whenLabel = isDelivery ? t("delivery") : t("pickup");
  const address = isDelivery ? order.deliveryAddress : order.pickupAddress;
  const labels = { total: t("total"), delivery: t("delivery"), free: t("free") };
  const fee = feeText(order, money, labels.free);
  const paymentLine = order.paymentMethod === "card" ? t("paymentCard") : isDelivery ? t("paymentDelivery") : t("payment");

  const html = layout(
    esc(t("title")),
    [
      p(esc(t("greeting", { name: order.customerName }))),
      p(esc(t("intro"))),
      p(`<strong>${esc(t("number"))}:</strong> ${esc(order.orderNumber)}`),
      p(`<strong>${esc(whenLabel)}:</strong> ${esc(when)}`),
      address ? p(`<strong>${esc(t("address"))}:</strong> ${esc(address)}`) : "",
      itemsTable(order, money, labels),
      order.note ? p(`<strong>${esc(t("note"))}:</strong> ${esc(order.note)}`) : "",
      p(esc(paymentLine)),
      `<p style="margin:0;font-size:14px;color:#765249;">${esc(t("questions"))}</p>`,
    ].join(""),
  );

  const text = [
    t("title"),
    "",
    t("greeting", { name: order.customerName }),
    t("intro"),
    "",
    `${t("number")}: ${order.orderNumber}`,
    `${whenLabel}: ${when}`,
    address ? `${t("address")}: ${address}` : "",
    "",
    ...order.items.map((i) => `${i.productName} × ${i.quantity}: ${money(i.lineTotal)}`),
    fee ? `${labels.delivery}: ${fee}` : "",
    `${t("total")}: ${money(order.total)}`,
    order.note ? `\n${t("note")}: ${order.note}` : "",
    "",
    paymentLine,
    t("questions"),
  ].join("\n");

  const { error } = await resend.emails.send({
    from: FROM,
    to: order.email,
    replyTo: OWNER,
    subject: t("subject", { number: order.orderNumber }),
    html,
    text,
  });

  if (error) throw new Error(`Resend (customer): ${error.message}`);
}

export async function sendOwnerNotification(order: OrderEmail) {
  // The owner always gets Czech
  const t = await getTranslations({ locale: "cs", namespace: "Email.owner" });
  const { money, date } = await helpers("cs");
  const when = whenText(order, date);
  const isDelivery = order.deliveryMethod === "delivery";
  const whenLabel = isDelivery ? t("delivery") : t("pickup");
  const address = isDelivery ? order.deliveryAddress : order.pickupAddress;
  const labels = { total: t("total"), delivery: t("delivery"), free: t("free") };
  const fee = feeText(order, money, labels.free);
  const paymentLabel = order.paymentMethod === "card" ? t("paidCard") : isDelivery ? t("onDelivery") : t("onPickup");
  const adminUrl = `${STRAPI_URL}/admin/content-manager/collection-types/api::order.order`;

  const html = layout(
    esc(t("title", { number: order.orderNumber })),
    [
      p(`<strong>${esc(whenLabel)}:</strong> ${esc(when)}`),
      isDelivery && address ? p(`<strong>${esc(t("address"))}:</strong> ${esc(address)}`) : "",
      p(`<strong>${esc(t("payment"))}:</strong> ${esc(paymentLabel)}`),
      p(
        `<strong>${esc(t("customer"))}:</strong> ${esc(order.customerName)}<br>` +
          `<a href="mailto:${esc(order.email)}" style="color:#A3475A;">${esc(order.email)}</a><br>` +
          `<a href="tel:${esc(order.phone)}" style="color:#A3475A;">${esc(order.phone)}</a>`,
      ),
      itemsTable(order, money, labels),
      order.note ? p(`<strong>${esc(t("note"))}:</strong> ${esc(order.note)}`) : "",
      p(`<a href="${esc(adminUrl)}" style="color:#A3475A;font-weight:bold;">${esc(t("open"))}</a>`),
    ].join(""),
  );

  const text = [
    t("title", { number: order.orderNumber }),
    `${whenLabel}: ${when}`,
    isDelivery && address ? `${t("address")}: ${address}` : "",
    `${t("payment")}: ${paymentLabel}`,
    `${t("customer")}: ${order.customerName}, ${order.email}, ${order.phone}`,
    "",
    ...order.items.map((i) => `${i.productName} × ${i.quantity}: ${money(i.lineTotal)}`),
    fee ? `${labels.delivery}: ${fee}` : "",
    `${t("total")}: ${money(order.total)}`,
    order.note ? `\n${t("note")}: ${order.note}` : "",
    "",
    adminUrl,
  ].join("\n");

  const { error } = await resend.emails.send({
    from: FROM,
    to: OWNER,
    replyTo: order.email, // the owner can reply straight to the customer
    subject: t("subject", { number: order.orderNumber, date: date(order.pickupDate) }),
    html,
    text,
  });

  if (error) throw new Error(`Resend (owner): ${error.message}`);
}