"use server";
import { after } from "next/server";
import { z } from "zod";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getProductsByIds, getShopSettings } from "@/lib/strapi";
import { getPickupDates, toPickupRules } from "@/lib/pickup";
import { countItems, getDeliveryFee, toOrderRules, toSlots } from "@/lib/order-rules";
import { countOrdersForDate, createOrder, updateOrder, type NewOrder } from "@/lib/orders";
import { sendOrderConfirmation, sendOwnerNotification } from "@/lib/email";
import { getUser } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { resolveVariant } from "@/lib/variants";

export type PlaceOrderResult =
  | { ok: true; orderNumber: string; redirectUrl: string | null }
  | { ok: false; error: "invalid" | "unavailable" | "date" | "full" | "minItems" | "generic"; fields?: string[] };

const schema = z
  .object({
    locale: z.string(),
    items: z
      .array(
        z.object({
          documentId: z.string().regex(/^[a-z0-9]{10,40}$/i),
          variant: z
            .array(
              z.object({
                groupId: z.number().int(),
                optionId: z.number().int(),
                groupName: z.string().max(100),
                label: z.string().max(100),
              }),
            )
            .max(10),
          quantity: z.number().int().min(1).max(20),
        }),
      )
      .min(1)
      .max(50),
    name: z.string().trim().min(2).max(100),
    email: z.email().max(200),
    phone: z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/),
    pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    pickupSlot: z.string().max(50), // may be empty: checked against the slots in Strapi below
    deliveryMethod: z.enum(["pickup", "delivery"]),
    street: z.string().trim().max(150),
    city: z.string().trim().max(100),
    zip: z.string().trim().max(10),
    note: z.string().trim().max(1000),
    paymentMethod: z.enum(["on_pickup", "card"]),
    terms: z.literal(true),
    marketing: z.boolean(),
  })
  // The address is only needed for delivery
  .superRefine((d, ctx) => {
    if (d.deliveryMethod !== "delivery") return;
    const require = (ok: boolean, field: string) => {
      if (!ok) ctx.addIssue({ code: "custom", path: [field], message: "invalid" });
    };
    require(d.street.length >= 3, "street");
    require(d.city.length >= 2, "city");
    require(/^\d{3} ?\d{2}$/.test(d.zip), "zip");
  });

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  // Honeypot: real people never fill in the hidden "website" field
  if (typeof input === "object" && input && "website" in input && (input as { website?: string }).website) {
    return { ok: false, error: "generic" };
  }

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "invalid",
      fields: Object.keys(z.flattenError(parsed.error).fieldErrors),
    };
  }

  const data = parsed.data;
  if (!hasLocale(routing.locales, data.locale)) return { ok: false, error: "invalid" };

  try {
    const sessionUser = await getUser();

    const [products, settings] = await Promise.all([
      getProductsByIds(data.locale, [...new Set(data.items.map((i) => i.documentId))]),
      getShopSettings(),
    ]);
    if (!settings || !products) {
      console.error("Checkout: Strapi returned", { settings: Boolean(settings), products: Boolean(products) });
      return { ok: false, error: "generic" };
    }

    const rules = toOrderRules(settings);
    if (countItems(data.items) < rules.minItems) return { ok: false, error: "minItems" };

    const isDelivery = data.deliveryMethod === "delivery";
    if (isDelivery && rules.deliveryPrice === null) {
      return { ok: false, error: "invalid", fields: ["deliveryMethod"] };
    }

    const lines = data.items.map((line) => {
      const product = products.find((p) => p.documentId === line.documentId);
      if (!product) return null;
      const resolved = resolveVariant(product, line.variant);
      return { product, quantity: line.quantity, resolved, variant: line.variant };
    });

    if (lines.some((l) => l === null || !l.resolved.available)) {
      return { ok: false, error: "unavailable" };
    }
    const validLines = lines as NonNullable<(typeof lines)[number]>[];

    const leadTime = Math.max(0, ...validLines.map((l) => l.product.leadTimeDays ?? 0));

    const allowedDates = getPickupDates(toPickupRules(settings), leadTime);
    if (!allowedDates.includes(data.pickupDate)) {
      return { ok: false, error: "date", fields: ["pickupDate"] };
    }

    const slots = toSlots(settings);
    if (slots.length > 0 && !slots.includes(data.pickupSlot)) {
      return { ok: false, error: "invalid", fields: ["pickupSlot"] };
    }

    if (settings.maxOrdersPerDay) {
      const count = await countOrdersForDate(data.pickupDate);
      if (count >= settings.maxOrdersPerDay) {
        return { ok: false, error: "full", fields: ["pickupDate"] };
      }
    }

        
    const items = validLines.map(({ product, quantity, resolved, variant }) => ({
      productDocumentId: product.documentId,
      productName: product.name,
      variantLabel: variant.length > 0 ? resolved.label : null,
      unitPrice: resolved.price,
      quantity,
      lineTotal: resolved.price * quantity,
    }));

    // Always calculated here, never taken from the browser
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const deliveryFee = isDelivery ? getDeliveryFee(rules, subtotal) : 0;

    const isCard = data.paymentMethod === "card";

    const newOrder: NewOrder = {
      customerName: data.name,
      email: data.email,
      phone: data.phone,
      pickupDate: data.pickupDate,
      pickupSlot: slots.length > 0 ? data.pickupSlot : null,
      deliveryMethod: data.deliveryMethod,
      deliveryAddress: isDelivery ? `${data.street}, ${data.zip} ${data.city}` : null,
      deliveryFee,
      note: data.note,
      items,
      total: subtotal + deliveryFee,
      paymentMethod: data.paymentMethod,
      paymentStatus: "unpaid",
      orderStatus: isCard ? "awaiting_payment" : "new",
      customerLocale: data.locale,
      marketingConsent: data.marketing,
      termsAcceptedAt: new Date().toISOString(),
      user: sessionUser?.id ?? null,
    };

    const { orderNumber, documentId } = await createOrder(newOrder);

    // Pay on pickup: done, send the emails right away
    if (!isCard) {
      after(async () => {
        const emailOrder = { ...newOrder, orderNumber, pickupAddress: settings.pickupAddress };
        const results = await Promise.allSettled([
          sendOrderConfirmation(emailOrder),
          sendOwnerNotification(emailOrder),
        ]);
        for (const r of results) {
          if (r.status === "rejected") console.error(r.reason);
        }
      });

      return { ok: true, orderNumber, redirectUrl: null };
    }

    // Card: create a Stripe payment page. Emails are sent by the webhook after payment.
    const base = `${process.env.SITE_URL}/${data.locale}`;

    try {
      const t = await getTranslations({ locale: data.locale, namespace: "Checkout" });
      const session = await stripe.checkout.sessions.create(
        {
          mode: "payment",
          customer_email: data.email,
          locale: data.locale === "cs" ? "cs" : "en",
          line_items: [
            ...items.map((i) => ({
              quantity: i.quantity,
              price_data: {
                currency: "czk",
                unit_amount: Math.round(i.unitPrice * 100), // Stripe counts in haléře
                product_data: {
                  name: i.variantLabel ? `${i.productName} (${i.variantLabel})` : i.productName,
                },
              },
            })),
            ...(deliveryFee > 0
              ? [
                  {
                    quantity: 1,
                    price_data: {
                      currency: "czk",
                      unit_amount: Math.round(deliveryFee * 100),
                      product_data: { name: t("delivery") },
                    },
                  },
                ]
              : []),
          ],
          metadata: { orderNumber },
          payment_intent_data: { metadata: { orderNumber } },
          expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
          success_url: `${base}/checkout/success?order=${orderNumber}`,
          cancel_url: `${base}/checkout?payment=cancelled`,
        },
        { idempotencyKey: `checkout-${documentId}` },
      );

      if (!session.url) throw new Error("Stripe session has no URL");
      await updateOrder(documentId, { stripeSessionId: session.id });

      return { ok: true, orderNumber, redirectUrl: session.url };
    } catch (error) {
      await updateOrder(documentId, { orderStatus: "cancelled" }).catch(console.error);
      throw error;
    }
  } catch (error) {
    console.error(error);
    return { ok: false, error: "generic" };
  }
}