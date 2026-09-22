import { getPathname } from "@/i18n/navigation";

export type AltHref = { pathname: string; query?: Record<string, string> };
export type Alternates = Record<string, AltHref>;

// Turns { cs: "slug-cz", en: "slug-en", uk: null } into links, skipping missing languages
export function buildAlternates(
  slugs: Record<string, string | null>,
  toHref: (slug: string) => AltHref,
): Alternates {
  return Object.fromEntries(
    Object.entries(slugs)
      .filter((entry): entry is [string, string] => Boolean(entry[1]))
      .map(([locale, slug]) => [locale, toHref(slug)]),
  );
}

// For <link rel="alternate" hreflang="…">, so Google knows the pages are translations
export function toLanguages(alternates: Alternates) {
  return Object.fromEntries(
    Object.entries(alternates).map(([locale, href]) => [locale, getPathname({ href, locale })]),
  );
}