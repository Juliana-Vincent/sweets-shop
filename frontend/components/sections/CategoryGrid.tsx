import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { strapiMedia, type CategoryGridSection } from "@/lib/strapi";
import { categoryPath } from "@/lib/routes";

export default function CategoryGrid({ data }: { data: CategoryGridSection }) {
  return (
    <section className="rounded-t-[36px] bg-milk px-6 py-14 md:rounded-t-[56px] md:px-24 md:py-24">
      <div className="mx-auto max-w-312">
        {data.title && (
          <h2 className="mb-8 font-display text-4xl leading-none md:mb-12 md:text-[56px]">
            {data.title}
          </h2>
        )}

        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-7">
          {data.categories.map((category) => {
            const img = strapiMedia(category.image?.url);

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
                <span className="font-display text-xl md:text-[28px]">{category.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}