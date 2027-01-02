import "server-only";
import { randomInt } from "node:crypto";
import qs from "qs";

const STRAPI_URL = process.env.STRAPI_URL!;
const TOKEN = process.env.STRAPI_ORDERS_TOKEN!;

export type OrderItem = {
  productDocumentId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  variantLabel: string | null;
};

export type NewOrder = {
  customerName: string;
  email: string;
  phone: string;
  pickupDate: string;
  pickupSlot: string | null; // null when no times are set up in Strapi
  deliveryMethod: "pickup" | "delivery";
  deliveryAddress: string | null;
  deliveryFee: number;
  note: string;
  items: OrderItem[];
  total: number;
  paymentMethod: "on_pickup" | "card";
  paymentStatus: "unpaid" | "paid" | "refunded";
  orderStatus: "awaiting_payment" | "new" | "confirmed" | "ready" | "completed" | "cancelled";
  customerLocale: string;
  marketingConsent: boolean;
  termsAcceptedAt: string;
  user: number | null;
};

export type StoredOrder = NewOrder & {
  documentId: string;
  orderNumber: string;
  stripeSessionId: string | null;
};

const headers = () => ({
  Authorization: `Bearer ${TOKEN}`,
  "Content-Type": "application/json",
});

export async function countOrdersForDate(date: string) {
  const query = qs.stringify(
    {
      filters: { pickupDate: { $eq: date }, orderStatus: { $ne: "cancelled" } },
      fields: ["orderNumber"],
      pagination: { pageSize: 1 },
    },
    { encodeValuesOnly: true },
  );

  const res = await fetch(`${STRAPI_URL}/api/orders?${query}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Strapi ${res.status} counting orders`);

  const json = await res.json();
  return (json.meta?.pagination?.total as number) ?? 0;
}

function generateOrderNumber() {
  // No 0/O or 1/I, so customers can read it out without mistakes
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += alphabet[randomInt(alphabet.length)];
  return `SM-${code}`;
}

export async function createOrder(order: NewOrder) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const orderNumber = generateOrderNumber();

    const res = await fetch(`${STRAPI_URL}/api/orders`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ data: { ...order, orderNumber } }),
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      return { orderNumber, documentId: json.data.documentId as string };
    }

    const body = await res.text();
    if (res.status === 400 && body.includes("unique")) continue; // rare collision, try another number
    throw new Error(`Strapi ${res.status} creating order: ${body}`);
  }

  throw new Error("Could not generate a unique order number");
}

export async function getOrderByNumber(orderNumber?: string | null) {
  if (!orderNumber || !/^SM-[A-Z0-9]{6}$/.test(orderNumber)) return null;

  const query = qs.stringify(
    {
      filters: { orderNumber: { $eq: orderNumber } },
      populate: { items: true },
      pagination: { pageSize: 1 },
    },
    { encodeValuesOnly: true },
  );

  const res = await fetch(`${STRAPI_URL}/api/orders?${query}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Strapi ${res.status} loading order ${orderNumber}`);

  const json = await res.json();
  return (json.data?.[0] as StoredOrder | undefined) ?? null;
}

export async function updateOrder(
  documentId: string,
  data: Partial<Pick<StoredOrder, "orderStatus" | "paymentStatus" | "stripeSessionId">>,
) {
  const res = await fetch(`${STRAPI_URL}/api/orders/${documentId}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ data }),
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`Strapi ${res.status} updating order: ${await res.text()}`);
}

export type OrderSummary = {
  documentId: string;
  orderNumber: string;
  orderStatus: NewOrder["orderStatus"];
  paymentStatus: NewOrder["paymentStatus"];
  paymentMethod: NewOrder["paymentMethod"];
  pickupDate: string;
  pickupSlot: string | null;
  deliveryMethod: NewOrder["deliveryMethod"] | null; // null on orders from before delivery existed
  deliveryFee: number | null;
  total: number;
  createdAt: string;
  items: OrderItem[];
};

export async function getOrdersForUser(userId: number) {
  const query = qs.stringify(
    {
      filters: { user: { id: { $eq: userId } } },
      fields: [
        "orderNumber",
        "orderStatus",
        "paymentStatus",
        "paymentMethod",
        "pickupDate",
        "pickupSlot",
        "deliveryMethod",
        "deliveryFee",
        "total",
      ],
      populate: { items: true },
      sort: ["createdAt:desc"],
      pagination: { pageSize: 50 },
    },
    { encodeValuesOnly: true },
  );

  const res = await fetch(`${STRAPI_URL}/api/orders?${query}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Strapi ${res.status} loading user orders: ${await res.text()}`);

  const json = await res.json();
  return (json.data as OrderSummary[]) ?? [];
}