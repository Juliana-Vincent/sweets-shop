import "server-only";
import qs from "qs";
import type { BlocksContent } from "@strapi/blocks-react-renderer";

const STRAPI_URL = process.env.STRAPI_URL!;
const TOKEN = process.env.STRAPI_API_TOKEN!;

export type StrapiImage = {
  url: string;
  alternativeText: string | null;
  width: number;
  height: number;
};

export type StrapiLink = {
  id: number;
  label: string;
  url: string;
  openInNewTab: boolean;
};

export type Global = {
  announcement: string | null;
  logo: StrapiImage | null;
  navLinks: StrapiLink[];
  footerColumns: { id: number; title: string; links: StrapiLink[] }[];
  newsletterTitle: string | null;
  newsletterText: string | null;
  copyright: string | null;
};

async function strapiFetch<T>(path: string, query: string, locale?: string): Promise<T | null> {
  const params = [locale ? `locale=${locale}` : "", query].filter(Boolean).join("&");

  const res = await fetch(`${STRAPI_URL}/api/${path}?${params}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
    next: { revalidate: 60, tags: ["strapi"] },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Strapi ${res.status} on /${path}`);

  const json = await res.json();
  return json.data ?? null;
}

export function strapiMedia(url?: string | null) {
  if (!url) return null;
  return url.startsWith("http") ? url : `${STRAPI_URL}${url}`;
}

export function getGlobal(locale: string) {
  return strapiFetch<Global>(
    "global",
    "populate[logo]=true&populate[navLinks]=true&populate[footerColumns][populate][links]=true",
    locale,
  );
}

export type Category = {
  id: number;
  name: string;
  slug: string;
  image: StrapiImage | null;
};

export type Product = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  price: number;
  weight: string | null;
  available: boolean;
  leadTimeDays: number | null;
  images: StrapiImage[] | null;
};

export type HeroSection = {
  __component: "sections.hero";
  id: number;
  title: string;
  text: string | null;
  image: StrapiImage | null;
  primaryButton: StrapiLink | null;
  secondaryButton: StrapiLink | null;
};

export type CategoryGridSection = {
  __component: "sections.category-grid";
  id: number;
  title: string | null;
  categories: Category[];
};

export type ProductRowSection = {
  __component: "sections.product-row";
  id: number;
  title: string | null;
  text: string | null;
  products: Product[];
  link: StrapiLink | null;
};

export type GiftBannerSection = {
  __component: "sections.gift-banner";
  id: number;
  title: string | null;
  text: string | null;
  images: StrapiImage[] | null;
  button: StrapiLink | null;
};

export type StepsSection = {
  __component: "sections.steps";
  id: number;
  title: string | null;
  steps: { id: number; title: string; text: string | null }[];
};

export type Section =
  | HeroSection
  | CategoryGridSection
  | ProductRowSection
  | GiftBannerSection
  | StepsSection;

export type Homepage = { sections: Section[] };

export function getHomepage(locale: string) {
  const query = qs.stringify(
    {
      populate: {
        sections: {
          on: {
            "sections.hero": { populate: "*" },
            "sections.category-grid": {
              populate: { categories: { populate: ["image"] } },
            },
            "sections.product-row": {
              populate: {
                products: {
                  fields: ["name", "slug", "price", "weight", "available"],
                  populate: ["images"],
                },
                link: true,
              },
            },
            "sections.gift-banner": { populate: "*" },
            "sections.steps": { populate: "*" },
          },
        },
      },
    },
    { encodeValuesOnly: true },
  );

  return strapiFetch<Homepage>("homepage", query, locale);
}
export function getCategories(locale: string) {
  const query = qs.stringify(
    {
      fields: ["name", "slug"],
      sort: ["name:asc"],
      pagination: { pageSize: 100 },
    },
    { encodeValuesOnly: true },
  );

  return strapiFetch<Category[]>("categories", query, locale);
}

export function getProducts(locale: string, categorySlug?: string) {
  const query = qs.stringify(
    {
      filters: categorySlug ? { category: { slug: { $eq: categorySlug } } } : undefined,
      fields: ["name", "slug", "price", "weight", "available"],
      populate: { images: true },
      sort: ["name:asc"],
      pagination: { pageSize: 100 },
    },
    { encodeValuesOnly: true },
  );

  return strapiFetch<Product[]>("products", query, locale);
}

export type Allergen = { id: number; name: string; code: number };

export type ProductDetail = Product & {
  description: BlocksContent | string | null;
  ingredients: string | null;
  leadTimeDays: number | null;
  category: Pick<Category, "id" | "name" | "slug"> | null;
  allergens: Allergen[];
};

export async function getProduct(locale: string, slug: string) {
  const query = qs.stringify(
    {
      filters: { slug: { $eq: slug } },
      populate: {
        images: true,
        category: { fields: ["name", "slug"] },
        allergens: { fields: ["name", "code"] },
      },
    },
    { encodeValuesOnly: true },
  );

  const products = await strapiFetch<ProductDetail[]>("products", query, locale);
  return products?.[0] ?? null;
}

export function getProductsByIds(locale: string, documentIds: string[]) {
  const query = qs.stringify(
    {
      filters: { documentId: { $in: documentIds } },
      fields: ["name", "slug", "price", "weight", "available", "leadTimeDays"],
      populate: { images: true },
      pagination: { pageSize: 100 },
    },
    { encodeValuesOnly: true },
  );

  return strapiFetch<Product[]>("products", query, locale);
}

export type ShopSettings = {
  pickupAddress: string | null;
  minLeadTimeDays: number | null;
  bookingWindowDays: number | null;
  maxOrdersPerDay: number | null;
  pickupMonday: boolean;
  pickupTuesday: boolean;
  pickupWednesday: boolean;
  pickupThursday: boolean;
  pickupFriday: boolean;
  pickupSaturday: boolean;
  pickupSunday: boolean;
  pickupSlots: { id: number; label: string }[];
  closedDates: { id: number; date: string }[];
};

export function getShopSettings() {
  return strapiFetch<ShopSettings>(
    "shop-setting",
    "populate[pickupSlots]=true&populate[closedDates]=true",
  );
}