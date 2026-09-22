"use server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getProductsByIds } from "@/lib/strapi";
import { resolveVariant } from "@/lib/variants";
import type { CartItem } from "@/lib/cart-store";
import type { CartProduct } from "@/lib/cart-types";

export type ResolvedCartLine = { line: CartItem; product: CartProduct | null };

export async function loadCartLines(locale: string, items: CartItem[]): Promise<ResolvedCartLine[]> {
  if (!hasLocale(routing.locales, locale) || !Array.isArray(items)) return [];

  const documentIds = [...new Set(items.map((i) => i.documentId))]
    .filter((id) => typeof id === "string" && /^[a-z0-9]{10,40}$/i.test(id))
    .slice(0, 50);

  if (documentIds.length === 0) return [];

  const products = (await getProductsByIds(locale, documentIds)) ?? [];
  const byId = new Map(products.map((p) => [p.documentId, p]));

  return items.map((line) => {
    const product = byId.get(line.documentId);
    if (!product) return { line, product: null };

    const resolved = resolveVariant(product, line.variant);
    return {
      line,
      product: {
        documentId: product.documentId,
        name: line.variant.length > 0 ? `${product.name} (${resolved.label})` : product.name,
        slug: product.slug,
        price: resolved.price,
        weight: product.weight,
        available: resolved.available,
        leadTimeDays: product.leadTimeDays,
        image: resolved.imageUrl ? { url: resolved.imageUrl, alt: resolved.imageAlt } : null,
      },
    };
  });
}