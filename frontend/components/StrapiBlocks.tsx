"use client";
import Image from "next/image";
import { BlocksRenderer, type BlocksContent } from "@strapi/blocks-react-renderer";
import { Link } from "@/i18n/navigation";
import { strapiMedia } from "@/lib/media";

// Other websites (Instagram, maps…) open in a new tab. Links to the shop's own pages
// should be written as paths in Strapi ("/products"), and stay in the same tab.
const isExternal = (url: string) => /^https?:\/\//i.test(url);

export default function StrapiBlocks({ content }: { content: BlocksContent }) {
  return (
    <BlocksRenderer
      content={content}
      blocks={{
        link: ({ children, url }) => {
          if (isExternal(url)) {
            return (
              // noopener: the new tab can't control this one; noreferrer: don't send our address along
              <a href={url} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            );
          }
          if (url.startsWith("/")) {
            // own page: client-side navigation, and the current language is added automatically
            return <Link href={url}>{children}</Link>;
          }
          return <a href={url}>{children}</a>; // mailto:, tel:, #anchor
        },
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
