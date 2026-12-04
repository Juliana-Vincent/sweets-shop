import { getTranslations } from "next-intl/server";
import { permanentRedirect } from "@/i18n/navigation";
import { categoryPath } from "@/lib/routes";
import Catalog from "@/components/Catalog";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Catalog" });
  return { title: `${t("title")} | Sweet Moment` };
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category } = await searchParams;

  if (category) permanentRedirect({ href: categoryPath(category), locale });

  return <Catalog locale={locale} />;
}