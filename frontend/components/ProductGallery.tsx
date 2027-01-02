"use client";
import Image from "next/image";
import { useRef, useState } from "react";

type GalleryImage = { url: string; alt: string };

export default function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return <div className="aspect-8/7 rounded-4xl bg-ribbon md:rounded-[44px]" />;
  }

  // The photos sit side by side in a strip that snaps: swipe on a phone, thumbnails on desktop
  const show = (i: number) => {
    const el = track.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollTo({ left: i * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={track}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex aspect-8/7 snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-4xl bg-ribbon [scrollbar-width:none] md:rounded-[44px]"
      >
        {images.map((img, i) => (
          <div key={img.url} className="relative h-full w-full shrink-0 snap-center">
            <Image
              src={img.url}
              alt={img.alt || (i === 0 ? name : `${name} ${i + 1}`)}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 50vw, (min-width: 640px) 576px, 100vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <div aria-hidden="true" className="flex justify-center gap-2 md:hidden">
            {images.map((img, i) => (
              <span
                key={img.url}
                className={`h-2 rounded-full transition-all ${i === active ? "w-5.5 bg-rose" : "w-2 bg-[#E2C4BA]"}`}
              />
            ))}
          </div>

          <div className="hidden justify-center gap-3 md:flex">
            {images.map((img, i) => (
              <button
                key={img.url}
                type="button"
                onClick={() => show(i)}
                aria-label={`${name} ${i + 1}`}
                aria-pressed={i === active}
                className={`relative size-26 overflow-hidden rounded-3xl bg-ribbon ${
                  i === active ? "ring-2 ring-rose ring-offset-4 ring-offset-blush" : "ring-1 ring-line"
                }`}
              >
                <Image src={img.url} alt="" fill sizes="104px" className="object-cover" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
