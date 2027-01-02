import type { ProductRowSection } from "@/lib/strapi";
import SmartLink from "@/components/SmartLink";
import ProductCard from "@/components/ProductCard";

export default function ProductRow({ data }: { data: ProductRowSection }) {
  return (
    <section className="px-6 py-14 md:px-12 md:py-24 lg:px-24">
      <div className="mx-auto max-w-312">
        <div className="mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-3">
            {data.title && (
              <h2 className="font-display text-4xl leading-none md:text-[56px]">{data.title}</h2>
            )}
            {data.text && <p className="text-cocoa-soft md:text-lg">{data.text}</p>}
          </div>
          {data.link && <SmartLink link={data.link} className="font-semibold text-rose underline underline-offset-4 md:text-[17px]" />}
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-7 lg:grid-cols-4">
          {data.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}