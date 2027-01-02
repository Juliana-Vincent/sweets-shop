import { getTranslations } from "next-intl/server";
import { getProducts, type ProductDetail } from "@/lib/strapi";
import ProductCard from "./ProductCard";

const MAX = 4;

export default async function RelatedProducts({ product, locale }: { product: ProductDetail; locale: string }) {
  const usable = (p: { documentId: string; available: boolean }) =>
    p.available && p.documentId !== product.documentId;

  // Chosen by hand in Strapi (Product → relatedProducts)
  let items = (product.relatedProducts ?? []).filter(usable);

  // Nothing chosen: other products, those from a different category first.
  // Flavours of this product are left out, they already have their own switcher above.
  if (items.length === 0) {
    const flavors = new Set(product.productLine?.products.map((p) => p.documentId));
    const sameCategory = (slug?: string) => Number(slug === product.category?.slug);

    items = ((await getProducts(locale)) ?? [])
      .filter((p) => usable(p) && !flavors.has(p.documentId))
      .sort((a, b) => sameCategory(a.category?.slug) - sameCategory(b.category?.slug));
  }

  if (items.length === 0) return null;
  const t = await getTranslations("Product");

  return (
    <section
      data-flush-footer
      className="rounded-t-[36px] bg-milk px-6 py-14 md:rounded-t-[56px] md:px-12 md:py-24 lg:px-24"
    >
      <div className="mx-auto max-w-312">
        <h2 className="mb-8 font-display text-4xl leading-none md:mb-11 md:text-[52px]">{t("related")}</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-7 lg:grid-cols-4">
          {items.slice(0, MAX).map((p) => (
            <ProductCard key={p.documentId} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
