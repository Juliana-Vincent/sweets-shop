import type { BlocksContent } from "@strapi/blocks-react-renderer";
import ReactMarkdown from "react-markdown";
import { strapiMedia } from "@/lib/media";
import StrapiBlocks from "./StrapiBlocks";

export default function RichText({ content }: { content: BlocksContent | string | null }) {
  if (!content) return null;

  // Markdown field → string (rendered on the server)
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

  if (Array.isArray(content)) {
    return <StrapiBlocks content={content} />;
  }

  return null;
}