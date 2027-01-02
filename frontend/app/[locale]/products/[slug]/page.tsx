import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import RichText from "@/components/RichText";
import { Link } from "@/i18n/navigation";
import { getProduct, getLocalizedSlugs, strapiMedia } from "@/lib/strapi";
import { buildAlternates, toLanguages } from "@/lib/alternates";
import SetAlternates from "@/components/SetAlternates";
import ProductGallery from "@/components/ProductGallery";
import AddToCart from "@/components/AddToCart";
import FlavorSwitcher from "@/components/FlavorSwitcher";
import Accordion from "@/components/Accordion";
import PickupInfo from "@/components/PickupInfo";
import RelatedProducts from "@/components/RelatedProducts";
import { categoryPath } from "@/lib/routes";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const product = await getProduct(locale, slug);
  if (!product) return {};

  const image = strapiMedia(product.images?.[0]?.url);
  const alternates = buildAlternates(
    await getLocalizedSlugs("products", product.documentId),
    (s) => ({ pathname: `/products/${s}` }),
  );

  return {
    title: `${product.name} | Sweet Moment`,
    openGraph: image ? { images: [image] } : undefined,
    alternates: { languages: toLanguages(alternates) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  const product = await getProduct(locale, slug);
  if (!product) notFound();
  
  const alternates = buildAlternates(
    await getLocalizedSlugs("products", product.documentId),
    (slug) => ({ pathname: `/products/${slug}` }),
  );

  const t = await getTranslations("Product");
  const format = await getFormatter();

  const images = (product.images ?? []).map((img) => ({
    url: strapiMedia(img.url)!,
    alt: img.alternativeText ?? "",
  }));
  const allergens = [...(product.allergens ?? [])].sort((a, b) => a.code - b.code);

  return (
    <><div className="mx-auto max-w-360 px-6 pb-24 pt-4 md:px-12 lg:px-24">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-2 text-sm text-cocoa-soft md:mb-8">
        <Link href="/" className="hover:text-rose">{t("home")}</Link>
        <span aria-hidden="true">/</span>
        {product.category ? (
          <Link
            href={categoryPath(product.category.slug)}
            className="hover:text-rose"
          >
            {product.category.name}
          </Link>
        ) : (
          <Link href="/products" className="hover:text-rose">{t("catalog")}</Link>
        )}
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-semibold text-cocoa">{product.name}</span>
      </nav>

      <div className="grid items-start gap-10 md:gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-20">
        {/* Stacked: photo first, at most ~576px wide so it doesn't fill a whole tablet screen.
            Desktop: the photo stays in view (sticky) while the info next to it scrolls.
            top-28 = just below the header (92px tall on desktop) plus a little air. */}
        <div className="mx-auto w-full max-w-xl lg:sticky lg:top-28 lg:max-w-none">
          <ProductGallery images={images} name={product.name} />
        </div>

        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-4">
            {product.category && (
              <Link
                href={categoryPath(product.category.slug)}
                className="-mb-1 self-start text-[15px] font-semibold text-rose underline underline-offset-4"
              >
                {product.category.name}
              </Link>
            )}
            <h1 className="font-display text-5xl leading-none tracking-tight text-balance hyphens-auto md:text-6xl xl:text-7xl">
              {product.name}
            </h1>

            <p className="flex items-baseline gap-3">
              <span className="font-display text-3xl md:text-4xl">
                {format.number(product.price, {
                  style: "currency",
                  currency: "CZK",
                  maximumFractionDigits: 0,
                })}
              </span>
              <span className="text-cocoa-soft">
                {t("perPiece")}
                {product.weight && `, ${product.weight}`}
              </span>
            </p>

            <FlavorSwitcher line={product.productLine} currentId={product.documentId} />
          </div>

          {product.description && (
            <div className="flex flex-col gap-3 text-lg leading-relaxed text-cocoa-soft">
              <RichText content={product.description} />
            </div>
          )}

          <AddToCart product={product} />

          {product.available && <PickupInfo leadTimeDays={product.leadTimeDays} />}

          <section className="flex flex-col gap-3">
            <h2 className="font-display text-2xl">{t("allergens")}</h2>
            {allergens.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {allergens.map((a) => (
                  <li
                    key={a.id}
                    className="flex h-11 items-center gap-2.5 rounded-full border-[1.5px] border-line bg-milk py-1 pl-1.5 pr-4 font-medium"
                  >
                    <span className="flex size-8 items-center justify-center rounded-full bg-cocoa text-xs font-bold text-milk">
                      {a.code}
                    </span>
                    {a.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-cocoa-soft">{t("noAllergens")}</p>
            )}
          </section>

          {(product.ingredients || product.storage) && (
            <div className="border-t border-line">
              {product.ingredients && <Accordion title={t("ingredients")} text={product.ingredients} open />}
              {product.storage && <Accordion title={t("storage")} text={product.storage} />}
            </div>
          )}
        </div>
      </div>
    </div>
    <RelatedProducts product={product} locale={locale} />
    <SetAlternates alternates={alternates} fallback={{ pathname: "/products" }} />
    </>
  );
}