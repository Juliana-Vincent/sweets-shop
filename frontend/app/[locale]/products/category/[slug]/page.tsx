import { getCategories, getLocalizedSlugs } from "@/lib/strapi";
import { buildAlternates, toLanguages } from "@/lib/alternates";
import { categoryPath } from "@/lib/routes";
import Catalog from "@/components/Catalog";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const category = (await getCategories(locale))?.find((c) => c.slug === slug);
  if (!category) return {};

  const alternates = buildAlternates(
    await getLocalizedSlugs("categories", category.documentId),
    (s) => ({ pathname: categoryPath(s) }),
  );

  return {
    title: `${category.name} | Sweet Moment`,
    alternates: { languages: toLanguages(alternates) },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { locale, slug } = await params;
  return <Catalog locale={locale} categorySlug={slug} />;
}