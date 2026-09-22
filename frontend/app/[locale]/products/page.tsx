import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCategories, getProducts, getLocalizedSlugs } from "@/lib/strapi";
import { buildAlternates } from "@/lib/alternates";
import SetAlternates from "@/components/SetAlternates";
import ProductCard from "@/components/ProductCard";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category } = await searchParams;
  const t = await getTranslations({ locale, namespace: "Catalog" });
  const categories = await getCategories(locale);
  const active = categories?.find((c) => c.slug === category);

  return { title: active ? `${active.name} | Sweet Moment` : `${t("title")} | Sweet Moment` };
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category } = await searchParams;
  const t = await getTranslations("Catalog");

  const [categories, products] = await Promise.all([
    getCategories(locale),
    getProducts(locale, category),
  ]);

  const active = categories?.find((c) => c.slug === category);
  if (category && !active) notFound();

  const alternates = active
    ? buildAlternates(await getLocalizedSlugs("categories", active.documentId), (slug) => ({
        pathname: "/products",
        query: { category: slug },
      })) : null;

  const pill = (isActive: boolean) =>
    `flex h-11 shrink-0 items-center rounded-full px-5 font-semibold transition-colors ${
      isActive ? "bg-cocoa text-milk" : "bg-milk text-cocoa hover:bg-ribbon"
    }`;

  return (
    <div className="mx-auto max-w-360 px-6 pb-24 pt-8 md:px-24 md:pt-12">
      {alternates && <SetAlternates alternates={alternates} fallback={{ pathname: "/products" }} />}
      <div className="mb-8 flex flex-col gap-2 md:mb-10">
        <h1 className="font-display text-5xl leading-none tracking-tight md:text-7xl">
          {active?.name ?? t("title")}
        </h1>
        <p className="text-cocoa-soft">{t("count", { count: products?.length ?? 0 })}</p>
      </div>

      {categories && categories.length > 0 && (
        <nav
          aria-label={t("filter")}
          className="-mx-6 mb-10 flex gap-2 overflow-x-auto px-6 pb-2 md:mx-0 md:flex-wrap md:px-0"
        >
          <Link href="/products" aria-current={!active ? "page" : undefined} className={pill(!active)}>
            {t("all")}
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={{ pathname: "/products", query: { category: c.slug } }}
              aria-current={active?.id === c.id ? "page" : undefined}
              className={pill(active?.id === c.id)}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {products && products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-7 md:gap-y-14 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="rounded-3xl bg-milk px-6 py-16 text-center text-cocoa-soft">{t("empty")}</p>
      )}
    </div>
  );
}