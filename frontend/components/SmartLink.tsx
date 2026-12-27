import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import type { StrapiLink } from "@/lib/strapi";

// Links not handled by the site's router: other websites, email, phone, page anchors
const isExternal = (url: string) => /^(https?:|mailto:|tel:|#)/.test(url);

// Make links typed in Strapi always point to the same page, however they were entered:
// "products" → "/products", "/cs/products" → "/products" (the locale is added by <Link>)
function toInternalPath(url: string) {
  const path = url.startsWith("/") ? url : `/${url}`;
  const localePrefix = new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`);
  return path.replace(localePrefix, "") || "/";
}

export default function SmartLink({ link, className }: { link: StrapiLink; className?: string }) {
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
    <Link href={toInternalPath(url)} className={className}>
      {link.label}
    </Link>
  );
}
