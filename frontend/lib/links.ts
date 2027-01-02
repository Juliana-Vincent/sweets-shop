import { routing } from "@/i18n/routing";

// Links not handled by the site's router: other websites, email, phone, page anchors
export const isExternal = (url: string) => /^(https?:|mailto:|tel:|#)/.test(url);

// Make links typed in Strapi always point to the same page, however they were entered:
// "products" → "/products", "/cs/products" → "/products" (the locale is added by <Link>)
export function toInternalPath(url: string) {
  const path = url.startsWith("/") ? url : `/${url}`;
  const localePrefix = new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`);
  return path.replace(localePrefix, "") || "/";
}

// Which nav link belongs to the current page? "/products/kinder" → the "/products" link.
// If several match, the most specific (longest) one wins.
export function findActiveLink<T extends { url: string }>(links: T[], pathname: string): T | null {
  let best: T | null = null;
  let bestLength = 0;
  for (const link of links) {
    const url = link.url.trim();
    if (isExternal(url)) continue;
    const path = toInternalPath(url).split(/[?#]/)[0].replace(/\/$/, "") || "/";
    const matches = path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
    if (matches && path.length > bestLength) {
      best = link;
      bestLength = path.length;
    }
  }
  return best;
}
