import { Link } from "@/i18n/navigation";
import type { StrapiLink } from "@/lib/strapi";

export default function SmartLink({ link, className }: { link: StrapiLink; className?: string }) {
  if (link.url.startsWith("http") || link.openInNewTab) {
    return (
      <a
        href={link.url}
        className={className}
        target={link.openInNewTab ? "_blank" : undefined}
        rel={link.openInNewTab ? "noopener noreferrer" : undefined}
      >
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.url} className={className}>
      {link.label}
    </Link>
  );
}