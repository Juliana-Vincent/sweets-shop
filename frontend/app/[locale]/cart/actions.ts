"use server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getProductsByIds, strapiMedia } from "@/lib/strapi";
import type { CartProduct } from "@/lib/cart-types";

export async function loadCartProducts(locale: string, documentIds: string[]): Promise<CartProduct[]> {
  if (!hasLocale(routing.locales, locale) || !Array.isArray(documentIds)) return [];

  const ids = documentIds
    .filter((id) => typeof id === "string" && /^[a-z0-9]{10,40}$/i.test(id))
    .slice(0, 50);

  if (ids.length === 0) return [];

  const products = (await getProductsByIds(locale, ids)) ?? [];

  return products.map((p) => {
    const img = p.images?.[0];
    const url = strapiMedia(img?.url);
    return {
      documentId: p.documentId,
      name: p.name,
      slug: p.slug,
      price: p.price,
      weight: p.weight,
      available: p.available,
      leadTimeDays: p.leadTimeDays,
      image: url ? { url, alt: img?.alternativeText ?? p.name } : null,
    };
  });
}