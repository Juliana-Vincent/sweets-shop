import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { strapiMedia, type Product } from "@/lib/strapi";

export default function ProductCard({ product }: { product: Product }) {
  const format = useFormatter();
  const t = useTranslations("Catalog");
  const image = product.images?.[0];
  const img = strapiMedia(image?.url);

  return (
    <Link href={`/products/${product.slug}`} className="group flex flex-col gap-3 md:gap-4">
      <div className="relative aspect-3/4 overflow-hidden rounded-full bg-ribbon md:aspect-7/10">
        {img && (
          <Image
            src={img}
            alt={image?.alternativeText ?? product.name}
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
              product.available ? "" : "opacity-60 grayscale-40"
            }`}
          />
        )}
        {!product.available && (
          <span className="absolute inset-x-0 bottom-[12%] mx-auto w-fit rounded-full bg-milk px-3 py-1 text-sm font-semibold">
            {t("unavailable")}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-0.5 px-2">
        <span className="font-display text-xl md:text-2xl">{product.name}</span>
        <span className="font-semibold">
          {format.number(product.price, {
            style: "currency",
            currency: "CZK",
            maximumFractionDigits: 0,
          })}
          {product.weight && (
            <span className="font-normal text-cocoa-soft">, {product.weight}</span>
          )}
        </span>
      </div>
    </Link>
  );
}