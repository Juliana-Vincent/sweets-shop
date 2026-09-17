import { BlocksRenderer, type BlocksContent } from "@strapi/blocks-react-renderer";
import ReactMarkdown from "react-markdown";

export default function RichText({ content }: { content: BlocksContent | string | null }) {
  if (!content) return null;

  if (typeof content === "string") {
    return <ReactMarkdown>{content}</ReactMarkdown>;
  }

  if (Array.isArray(content)) {
    return <BlocksRenderer content={content} />;
  }

  return null;
}