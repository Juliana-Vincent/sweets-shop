import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { strapiMedia, type CategoryGridSection } from "@/lib/strapi";
import { categoryPath } from "@/lib/routes";

export default function CategoryGrid({ data }: { data: CategoryGridSection }) {
  const t = useTranslations("Catalog");

  return (
    <section className="rounded-t-[36px] bg-milk px-6 py-14 md:rounded-t-[56px] md:px-12 md:py-24 lg:px-24">
      <div className="mx-auto max-w-312">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-12">
          {data.title && (
            <h2 className="font-display text-4xl leading-none md:text-[56px]">{data.title}</h2>
          )}
          <Link href="/products" className="font-semibold text-rose underline underline-offset-4 md:text-[17px]">
            {t("viewAll")}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-5 lg:gap-7">
          {data.categories.map((category) => {
            const img = strapiMedia(category.image?.url);
            const count = category.products?.length ?? 0;
            // Own text from Strapi (Category → subtitle), otherwise the number of products
            const note = category.subtitle || (count > 0 ? t("count", { count }) : null);

            return (
              <Link
                key={category.id}
                href={categoryPath(category.slug)}
                className="flex flex-col gap-3 md:gap-4"
              >
                <div className="relative aspect-3/4 overflow-hidden rounded-b-3xl rounded-t-full bg-ribbon">
                  {img && (
                    <Image
                      src={img}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 25vw, 50vw"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-col gap-1 lg:px-2">
                  <span className="font-display text-xl leading-tight lg:text-2xl xl:text-[28px]">{category.name}</span>
                  {note && <span className="text-sm text-cocoa-soft md:text-base">{note}</span>}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}