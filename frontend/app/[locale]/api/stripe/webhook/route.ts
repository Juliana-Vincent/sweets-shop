import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { getOrderByNumber, updateOrder } from "@/lib/orders";
import { getShopSettings } from "@/lib/strapi";
import { sendOrderConfirmation, sendOwnerNotification } from "@/lib/email";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new NextResponse("Missing signature", { status: 400 });

  const body = await request.text();
  let event: Stripe.Event;

  // Rejects anything that wasn't signed by Stripe
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        if (session.payment_status === "paid") await markPaid(session);
        break;
      }

      case "checkout.session.expired": {
        const session = event.data.object;
        const order = await getOrderByNumber(session.metadata?.orderNumber);
        if (order && order.orderStatus === "awaiting_payment" && order.paymentStatus === "unpaid") {
          await updateOrder(order.documentId, { orderStatus: "cancelled" });
        }
        break;
      }
    }
  } catch (error) {
    console.error(error);
    // 500 tells Stripe to retry later
    return new NextResponse("Webhook handler failed", { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function markPaid(session: Stripe.Checkout.Session) {
  const order = await getOrderByNumber(session.metadata?.orderNumber);
  if (!order) throw new Error(`No order for Stripe session ${session.id}`);
  if (order.stripeSessionId !== session.id) {
    throw new Error(`Session mismatch for order ${order.orderNumber}`);
  }

  // Stripe can deliver the same event twice; don't send emails twice
  if (order.paymentStatus === "paid") return;

  if (session.amount_total !== Math.round(order.total * 100)) {
    console.error(`Amount mismatch on ${order.orderNumber}: Stripe ${session.amount_total}, order ${order.total}`);
  }

  await updateOrder(order.documentId, { paymentStatus: "paid", orderStatus: "new" });

  const settings = await getShopSettings();
  const emailOrder = {
    ...order,
    paymentStatus: "paid" as const,
    pickupAddress: settings?.pickupAddress ?? null,
  };

  const results = await Promise.allSettled([
    sendOrderConfirmation(emailOrder),
    sendOwnerNotification(emailOrder),
  ]);
  for (const r of results) {
    if (r.status === "rejected") console.error(r.reason);
  }
}