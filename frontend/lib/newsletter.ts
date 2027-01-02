import "server-only";

const STRAPI_URL = process.env.STRAPI_URL!;
const TOKEN = process.env.STRAPI_ORDERS_TOKEN!;

export async function addSubscriber(email: string, language: string) {
  const res = await fetch(`${STRAPI_URL}/api/newsletter-subscribers`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ data: { email, language } }),
    cache: "no-store",
  });
  if (res.ok) return;

  const body = await res.text();
  // Already on the list. That's fine, and we don't tell: nobody should be able
  // to find out from the form whose address is subscribed.
  if (res.status === 400 && body.includes("unique")) return;

  throw new Error(`Strapi ${res.status} adding subscriber: ${body}`);
}
