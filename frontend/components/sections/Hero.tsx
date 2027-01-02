"use client";
import { useState } from "react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { strapiMedia } from "@/lib/media";
import type { HeroSection } from "@/lib/strapi";
import SmartLink from "@/components/SmartLink";
import QuickAdd from "@/components/QuickAdd";
import { BowIcon } from "@/components/icons";

export default function Hero({ data }: { data: HeroSection }) {
  const t = useTranslations("Hero");
  const format = useFormatter();

  // Only what can be shown and bought
  const flavors = (data.flavors ?? []).filter((p) => p.available && p.images?.[0]);
  const [activeId, setActiveId] = useState(flavors[0]?.documentId);
  const active = flavors.find((p) => p.documentId === activeId) ?? flavors[0];

  // The other big photos start loading only when the visitor goes for the picker
  const [preload, setPreload] = useState(false);

  // With flavours the photo follows the picker; without them it's the section's own image
  const photos = active
    ? flavors.map((p) => ({ id: p.documentId, url: strapiMedia(p.images![0].url)!, alt: p.images![0].alternativeText || p.name }))
    : data.image
      ? [{ id: "image", url: strapiMedia(data.image.url)!, alt: data.image.alternativeText ?? "" }]
      : [];
  const activePhoto = active?.documentId ?? "image";

  return (
    <section className="mx-auto grid max-w-360 items-center gap-y-6 px-6 pb-16 pt-6 md:grid-cols-2 md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-16 md:gap-y-0 md:px-12 md:pb-24 md:pt-10 lg:px-24">
      {data.eyebrow && (
        <p className="order-1 text-center text-sm font-semibold uppercase tracking-[0.2em] text-rose md:col-start-1 md:row-start-2 md:mb-6 md:text-left">
          {data.eyebrow}
        </p>
      )}

      <div className="order-3 mt-4 flex min-w-0 flex-col gap-6 md:col-start-1 md:row-start-3 md:mt-0 md:gap-8">
        <h1 className="font-display text-5xl leading-none tracking-tight lg:text-6xl xl:text-[86px]">
          {data.title}
        </h1>

        {data.text && (
          <p className="max-w-lg text-lg leading-relaxed text-cocoa-soft md:text-xl">{data.text}</p>
        )}

        <div className="flex flex-col gap-3 whitespace-nowrap sm:flex-row sm:flex-wrap md:max-lg:flex-col">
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

        {active && flavors.length > 1 && (
          <div
            className="flex flex-col gap-3 md:mt-2 md:gap-4"
            onPointerEnter={() => setPreload(true)}
            onFocus={() => setPreload(true)}
          >
            <p className="flex items-baseline gap-2">
              <span className="text-[15px] text-cocoa-soft">{t("flavor")}</span>
              <Link
                href={`/products/${active.slug}`}
                aria-live="polite"
                className="font-display text-xl italic underline-offset-4 hover:underline md:text-2xl"
              >
                {active.name}
              </Link>
            </p>

            {/* Phone: one row that scrolls sideways. The padding leaves room for the ring. */}
            <div
              role="group"
              aria-label={t("pick")}
              className="-mx-6 flex gap-3.5 overflow-x-auto px-6 py-1.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-1.5"
            >
              {flavors.map((p) => {
                const isActive = p.documentId === active.documentId;
                return (
                  <button
                    key={p.documentId}
                    type="button"
                    aria-label={p.name}
                    aria-pressed={isActive}
                    onClick={() => setActiveId(p.documentId)}
                    className={`relative size-13 shrink-0 overflow-hidden rounded-full bg-milk transition-shadow lg:size-15 ${
                      isActive
                        ? "ring-3 ring-rose ring-offset-3 ring-offset-blush"
                        : "ring-[1.5px] ring-line hover:ring-3 hover:ring-rose/40"
                    }`}
                  >
                    <Image src={strapiMedia(p.images![0].url)!} alt="" fill sizes="60px" className="object-cover" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {photos.length > 0 && (
        <div className="relative order-2 mx-auto aspect-2/3 w-full max-w-70 sm:max-w-80 md:col-start-2 md:row-[1/5] md:max-w-105">
          <div className="absolute inset-x-[-10%] top-[12%] aspect-square rounded-full bg-ribbon" />
          <div className="relative h-full overflow-hidden rounded-full border-8 border-milk bg-ribbon shadow-[0_30px_60px_rgba(122,58,70,0.18)]">
            {photos.map((photo, i) => {
              const isActive = photo.id === activePhoto;
              if (!isActive && !preload) return null;
              return (
                <Image
                  key={photo.id}
                  src={photo.url}
                  alt={isActive ? photo.alt : ""}
                  aria-hidden={!isActive}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 768px) 420px, 320px"
                  className={`object-cover transition-[opacity,scale] duration-500 ease-out motion-reduce:transition-none ${
                    isActive ? "" : "scale-105 opacity-0"
                  }`}
                />
              );
            })}
          </div>

          <BowIcon className="absolute -right-2 -top-1 size-17 fill-ribbon stroke-rose md:-right-4 md:top-4 md:size-24" />

          {active && (
            <div className="absolute -left-10 bottom-10 hidden w-72 flex-col gap-3.5 rounded-[28px] bg-milk p-5.5 shadow-[0_20px_44px_rgba(122,58,70,0.16)] lg:flex">
              <div className="flex flex-col gap-0.5">
                {active.category && <span className="text-sm text-cocoa-soft">{active.category.name}</span>}
                <span className="font-display text-[28px] leading-tight">{active.name}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-lg font-semibold">
                  {format.number(active.price, { style: "currency", currency: "CZK", maximumFractionDigits: 0 })}
                </span>
                <QuickAdd
                  key={active.documentId}
                  documentId={active.documentId}
                  name={active.name}
                  slug={active.slug}
                  hasVariants={active.variantGroups.length > 0}
                  label={active.variantGroups.length > 0 ? t("choose") : t("add")}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
