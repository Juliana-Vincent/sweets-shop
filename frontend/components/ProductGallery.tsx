"use client";
import Image from "next/image";
import { useState } from "react";

type GalleryImage = { url: string; alt: string };

export default function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  if (!current) {
    return <div className="aspect-8/7 rounded-4xl bg-ribbon md:rounded-[44px]" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-8/7 overflow-hidden rounded-4xl bg-ribbon md:rounded-[44px]">
        <Image
          key={current.url}
          src={current.url}
          alt={current.alt || name}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, (min-width: 640px) 576px, 100vw"
          className="animate-[fadeIn_.4s_ease] object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="flex justify-center gap-3">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`${name} ${i + 1}`}
              aria-pressed={i === active}
              className={`relative size-20 overflow-hidden rounded-3xl bg-ribbon md:size-26 ${
                i === active ? "ring-2 ring-rose ring-offset-4 ring-offset-blush" : "ring-1 ring-line"
              }`}
            >
              <Image src={img.url} alt="" fill sizes="104px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}