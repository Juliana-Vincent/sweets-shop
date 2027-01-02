import { Link } from "@/i18n/navigation";
import { isExternal, toInternalPath } from "@/lib/links";
import type { StrapiLink } from "@/lib/strapi";

type Props = { link: StrapiLink; className?: string; active?: boolean };

export default function SmartLink({ link, className, active }: Props) {
  const url = link.url.trim();

  if (isExternal(url) || link.openInNewTab) {
    return (
      <a
        href={url}
        className={className}
        target={link.openInNewTab ? "_blank" : undefined}
        rel={link.openInNewTab ? "noopener noreferrer" : undefined}
      >
        {link.label}
      </a>
    );
  }

  return (
    <Link href={toInternalPath(url)} className={className} aria-current={active ? "page" : undefined}>
      {link.label}
    </Link>
  );
}
