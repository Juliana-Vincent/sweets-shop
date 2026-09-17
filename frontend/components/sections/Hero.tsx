import Image from "next/image";
import { strapiMedia, type HeroSection } from "@/lib/strapi";
import SmartLink from "@/components/SmartLink";

export default function Hero({ data }: { data: HeroSection }) {
  const img = strapiMedia(data.image?.url);

  return (
    <section className="mx-auto grid max-w-360 items-center gap-10 px-6 pb-16 pt-6 md:grid-cols-2 md:gap-16 md:px-24 md:pb-24 md:pt-10">
      <div className="order-2 flex flex-col gap-6 md:order-1 md:gap-8">
        <h1 className="font-display text-5xl leading-none tracking-tight md:text-[86px]">
          {data.title}
        </h1>

        {data.text && (
          <p className="max-w-lg text-lg leading-relaxed text-cocoa-soft md:text-xl">{data.text}</p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          {data.primaryButton && (
            <SmartLink
              link={data.primaryButton}
              className="flex h-14 items-center justify-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
            />
          )}
          {data.secondaryButton && (
            <SmartLink
              link={data.secondaryButton}
              className="flex h-14 items-center justify-center rounded-full border-[1.5px] border-cocoa px-8 font-semibold"
            />
          )}
        </div>
      </div>

      {img && data.image && (
        <div className="relative order-1 mx-auto aspect-2/3 w-full max-w-105 md:order-2">
          <div className="absolute inset-x-[-10%] top-[12%] aspect-square rounded-full bg-ribbon" />
          <div className="relative h-full overflow-hidden rounded-full border-8 border-milk shadow-[0_30px_60px_rgba(122,58,70,0.18)]">
            <Image
              src={img}
              alt={data.image.alternativeText ?? ""}
              fill
              priority
              sizes="(min-width: 768px) 420px, 90vw"
              className="object-cover"
            />
          </div>
        </div>
      )}
    </section>
  );
}