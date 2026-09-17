import Image from "next/image";
import { strapiMedia, type GiftBannerSection } from "@/lib/strapi";
import SmartLink from "@/components/SmartLink";

export default function GiftBanner({ data }: { data: GiftBannerSection }) {
  const [main, second] = data.images ?? [];
  const mainUrl = strapiMedia(main?.url);
  const secondUrl = strapiMedia(second?.url);

  return (
    <section className="mx-auto grid max-w-360 items-center gap-10 px-6 pb-16 md:grid-cols-2 md:gap-20 md:px-24 md:pb-28">
      <div className="relative">
        {mainUrl && (
          <div className="relative aspect-4/5 w-full overflow-hidden rounded-4xl bg-ribbon md:w-[80%] md:rounded-[44px]">
            <Image
              src={mainUrl}
              alt={main.alternativeText ?? ""}
              fill
              sizes="(min-width: 768px) 40vw, 90vw"
              className="object-cover"
            />
          </div>
        )}
        {secondUrl && (
          <div className="absolute bottom-10 right-0 hidden aspect-2/3 w-[40%] overflow-hidden rounded-full border-10 border-blush bg-ribbon md:block">
            <Image
              src={secondUrl}
              alt={second.alternativeText ?? ""}
              fill
              sizes="20vw"
              className="object-cover"
            />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5 md:gap-7">
        {data.title && (
          <h2 className="font-display text-4xl leading-none md:text-6xl">{data.title}</h2>
        )}
        {data.text && (
          <p className="max-w-md text-lg leading-relaxed text-cocoa-soft">{data.text}</p>
        )}
        {data.button && (
          <SmartLink
            link={data.button}
            className="flex h-14 items-center justify-center self-stretch rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95 sm:self-start"
          />
        )}
      </div>
    </section>
  );
}