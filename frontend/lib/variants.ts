import type { SelectedVariant } from "./cart-types";
import type { Product, ProductDetail, StrapiImage } from "./strapi";
import { strapiMedia } from "./media";

export function resolveVariant(product: Product | ProductDetail, variant: SelectedVariant[]) {
  let price = product.price;
  let available = product.available;
  let image: StrapiImage | null = product.images?.[0] ?? null;
  const labels: string[] = [];

  for (const selected of variant) {
    const group = product.variantGroups.find((g) => g.id === selected.groupId);
    const option = group?.options.find((o) => o.id === selected.optionId);
    if (!group || !option) continue; // stale selection; ignore rather than crash

    if (option.priceOverride !== null) price = option.priceOverride;
    if (option.image) image = option.image;
    if (!option.available) available = false;
    labels.push(`${group.name}: ${option.label}`);
  }

  return {
    price,
    available,
    imageUrl: strapiMedia(image?.url),
    imageAlt: image?.alternativeText ?? product.name,
    label: labels.join(", "),
  };
}

export function isVariantComplete(product: ProductDetail, variant: SelectedVariant[]) {
  return product.variantGroups.every((group) =>
    variant.some((v) => v.groupId === group.id),
  );
}