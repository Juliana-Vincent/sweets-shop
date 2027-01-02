import "server-only";
import qs from "qs";
import type { BlocksContent } from "@strapi/blocks-react-renderer";
export { strapiMedia } from "./media";
import { routing } from "@/i18n/routing";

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

export type Category = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  image: StrapiImage | null;
};

// What a product card needs. Lists load only this, not the whole product.
export type CardProduct = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  price: number;
  weight: string | null;
  available: boolean;
  images: StrapiImage[] | null;
  variantGroups: { id: number; name: string }[];
  category: { id: number; name: string; slug: string } | null;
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
  variantGroups: VariantGroup[];
};

export type VariantOption = {
  id: number;
  label: string;
  priceOverride: number | null;
  image: StrapiImage | null;
  available: boolean;
};

export type VariantGroup = {
  id: number;
  name: string;
  options: VariantOption[];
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

export function getGlobal(locale: string) {
  return strapiFetch<Global>(
    "global",
    "populate[logo]=true&populate[navLinks]=true&populate[footerColumns][populate][links]=true",
    locale,
  );
}

export type HeroSection = {
  __component: "sections.hero";
  id: number;
  eyebrow: string | null;
  title: string;
  text: string | null;
  image: StrapiImage | null;
  primaryButton: StrapiLink | null;
  secondaryButton: StrapiLink | null;
  flavors: CardProduct[] | null;
};

export type ShopSettings = {
  pickupAddress: string | null;
  minLeadTimeDays: number | null;
  bookingWindowDays: number | null;
  maxOrdersPerDay: number | null;
  minOrderItems: number | null;
  deliveryPrice: number | null;
  freeDeliveryOver: number | null;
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

export type CategoryGridSection = {
  __component: "sections.category-grid";
  id: number;
  title: string | null;
  categories: (Category & { subtitle: string | null; products: { id: number }[] | null })[];
};

export type ProductRowSection = {
  __component: "sections.product-row";
  id: number;
  title: string | null;
  text: string | null;
  products: CardProduct[];
  link: StrapiLink | null;
};

export type GiftBannerSection = {
  __component: "sections.gift-banner";
  id: number;
  title: string | null;
  text: string | null;
  images: StrapiImage[] | null;
  button: StrapiLink | null;
  noteTitle: string | null;
  noteText: string | null;
  noteLink: StrapiLink | null;
};
 
export type Allergen = { id: number; name: string; code: number };

// The allergens page also shows a description and an icon
export type AllergenDetail = Allergen & {
  description: string | null;
  icon: StrapiImage | null;
};

export type ProductDetail = Product & {
  description: BlocksContent | string | null;
  ingredients: string | null;
  storage: string | null;
  relatedProducts: CardProduct[] | null;
  leadTimeDays: number | null;
  category: Pick<Category, "id" | "name" | "slug"> | null;
  allergens: Allergen[];
  variantGroups: VariantGroup[];
  productLine: ProductLine | null;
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

const CARD_QUERY = {
  fields: ["name", "slug", "price", "weight", "available"],
  populate: {
    images: true,
    variantGroups: { fields: ["name"] },
    category: { fields: ["name", "slug"] },
  },
};

const SECTIONS_POPULATE = {
  on: {
    "sections.hero": {
      populate: { image: true, primaryButton: true, secondaryButton: true, flavors: CARD_QUERY },
    },
    "sections.category-grid": {
      populate: { categories: { populate: { image: true, products: { fields: ["slug"] } } } },
    },
    "sections.product-row": {
      populate: {
        products: CARD_QUERY,
        link: true,
      },
    },
    "sections.gift-banner": { populate: "*" },
    "sections.steps": { populate: "*" },
  },
};

export function getHomepage(locale: string) {
  const query = qs.stringify(
    { populate: { sections: SECTIONS_POPULATE } },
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
      ...CARD_QUERY,
      sort: ["name:asc"],
      pagination: { pageSize: 100 },
    },
    { encodeValuesOnly: true },
  );

  return strapiFetch<CardProduct[]>("products", query, locale);
}

export async function getProduct(locale: string, slug: string) {
  const query = qs.stringify(
    {
      filters: { slug: { $eq: slug } },
      populate: {
        images: true,
        category: { fields: ["name", "slug"] },
        allergens: { fields: ["name", "code"] },
        relatedProducts: CARD_QUERY,
        variantGroups: { populate: { options: { populate: ["image"] } } },
        productLine: {
          fields: ["name", "label"],
          populate: {
            products: {
              fields: ["name", "slug", "available"],
              populate: ["images"],
            },
          },
        },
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
      populate: {
        images: true,
        variantGroups: { populate: { options: { populate: ["image"] } } },
      },
      pagination: { pageSize: 100 },
    },
    { encodeValuesOnly: true },
  );

  return strapiFetch<Product[]>("products", query, locale);
}

export function getAllergens(locale: string) {
  const query = qs.stringify(
    {
      fields: ["name", "code", "description"],
      populate: { icon: true },
      sort: ["code:asc"],
      pagination: { pageSize: 100 },
    },
    { encodeValuesOnly: true },
  );

  return strapiFetch<AllergenDetail[]>("allergens", query, locale);
}

export type AllergensPage = {
  title: string;
  regulation: string | null;
  intro: string | null;
};

export function getAllergensPage(locale: string) {
  return strapiFetch<AllergensPage>("allergens-page", "", locale);
}

export function getShopSettings() {
  return strapiFetch<ShopSettings>(
    "shop-setting",
    "populate[pickupSlots]=true&populate[closedDates]=true",
  );
}

export async function getLocalizedSlugs(collection: string, documentId: string) {
  const entries = await Promise.all(
    routing.locales.map(async (locale) => {
      const entry = await strapiFetch<{ slug: string }>(
        `${collection}/${documentId}`,
        "fields[0]=slug",
        locale,
      );
      return [locale, entry?.slug ?? null] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<string, string | null>;
}

export type ArticleListItem = {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  excerpt: string | null;
  publishedAt: string;
  cover: StrapiImage | null;
};

export type Article = ArticleListItem & {
  content: BlocksContent | string | null;
};

export async function getArticles(locale: string, page = 1, pageSize = 9) {
  const query = qs.stringify(
    {
      fields: ["title", "slug", "excerpt", "publishedAt"],
      populate: { cover: true },
      sort: ["publishedAt:desc"],
      pagination: { page, pageSize },
    },
    { encodeValuesOnly: true },
  );

  const res = await fetch(`${STRAPI_URL}/api/articles?locale=${locale}&${query}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
    next: { revalidate: 60, tags: ["strapi"] },
  });
  if (!res.ok) throw new Error(`Strapi ${res.status} on /articles`);

  const json = await res.json();
  return {
    articles: (json.data ?? []) as ArticleListItem[],
    pageCount: (json.meta?.pagination?.pageCount as number) ?? 1,
  };
}

export async function getArticle(locale: string, slug: string) {
  const query = qs.stringify(
    {
      filters: { slug: { $eq: slug } },
      populate: { cover: true },
    },
    { encodeValuesOnly: true },
  );

  const articles = await strapiFetch<Article[]>("articles", query, locale);
  return articles?.[0] ?? null;
}

export type AboutPage = {
  title: string;
  intro: string | null;
  image: StrapiImage | null;
  content: BlocksContent | string | null;
  sections: Section[] | null;
};

export function getAboutPage(locale: string) {
  const query = qs.stringify(
    { populate: { image: true, sections: SECTIONS_POPULATE } },
    { encodeValuesOnly: true },
  );

  return strapiFetch<AboutPage>("about-page", query, locale);
}

export type ProductLine = {
  id: number;
  documentId: string;
  name: string;
  label: string | null;
  products: Pick<Product, "id" | "documentId" | "name" | "slug" | "available" | "images">[];
};