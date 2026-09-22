"use client";
import Image from "next/image";
import { BlocksRenderer, type BlocksContent } from "@strapi/blocks-react-renderer";
import { strapiMedia } from "@/lib/media";

export default function StrapiBlocks({ content }: { content: BlocksContent }) {
  return (
    <BlocksRenderer
      content={content}
      blocks={{
        image: ({ image }) => {
          const url = strapiMedia(image.url);
          if (!url) return null;
          return (
            <Image
              src={url}
              alt={image.alternativeText ?? ""}
              width={image.width}
              height={image.height}
              sizes="(min-width: 768px) 720px, 100vw"
            />
          );
        },
      }}
    />
  );
}