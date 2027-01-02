import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { strapiMedia, type CardProduct } from "@/lib/strapi";
import QuickAdd from "./QuickAdd";

export default function ProductCard({ product }: { product: CardProduct }) {
  const format = useFormatter();
  const t = useTranslations("Catalog");
  const image = product.images?.[0];
  const img = strapiMedia(image?.url);
  const href = `/products/${product.slug}`;

  return (
    <div className="@container group flex flex-col gap-3 md:gap-4">
      {/* The name below is the link for screen readers and keyboard; this one is for the mouse */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-8/7 overflow-hidden rounded-3xl bg-ribbon md:rounded-4xl"
      >
        {img && (
          <Image
            src={img}
            alt={image?.alternativeText ?? product.name}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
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
      </Link>

      {/* Narrow card: the name gets the full width, price and button share the row below.
          Card from 15rem wide: name and price on the left, the button next to both.
          (@… looks at the width of the card, not of the screen) */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-1 @min-[15rem]:px-2">
        <Link
          href={href}
          className="col-span-2 font-display text-xl leading-tight hover:text-rose @min-[15rem]:col-span-1 @min-[15rem]:text-2xl"
        >
          {product.name}
        </Link>
        <span className="col-start-1 row-start-2 font-semibold">
          {format.number(product.price, {
            style: "currency",
            currency: "CZK",
            maximumFractionDigits: 0,
          })}
          {product.weight && (
            <span className="font-normal text-cocoa-soft">
              , <span className="whitespace-nowrap">{product.weight}</span>
            </span>
          )}
        </span>
        {product.available && (
          <div className="col-start-2 row-start-2 @min-[15rem]:row-span-2 @min-[15rem]:row-start-1">
            <QuickAdd
              documentId={product.documentId}
              name={product.name}
              slug={product.slug}
              hasVariants={product.variantGroups.length > 0}
            />
          </div>
        )}
      </div>
    </div>
  );
}
