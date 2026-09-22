import Image from "next/image";
import { BlocksRenderer, type BlocksContent } from "@strapi/blocks-react-renderer";
import ReactMarkdown from "react-markdown";
import { strapiMedia } from "@/lib/media";

export default function RichText({ content }: { content: BlocksContent | string | null }) {
  if (!content) return null;

  // Markdown field → string
  if (typeof content === "string") {
    return (
      <ReactMarkdown
        components={{
          img: ({ src, alt }) => {
            const url = typeof src === "string" ? strapiMedia(src) : null;
            // eslint-disable-next-line @next/next/no-img-element
            return url ? <img src={url} alt={alt ?? ""} loading="lazy" /> : null;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    );
  }

  // Blocks field → array
  if (Array.isArray(content)) {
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

  return null;
}