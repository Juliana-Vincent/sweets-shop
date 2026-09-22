import Image from "next/image";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getArticles, strapiMedia } from "@/lib/strapi";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Articles" });
  return { title: `${t("title")} | Sweet Moment`, description: t("intro") };
}

export default async function ArticlesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { page: pageParam } = await searchParams;

  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);
  const { articles, pageCount } = await getArticles(locale, page);
  if (page > 1 && articles.length === 0) notFound();

  const t = await getTranslations("Articles");
  const format = await getFormatter();

  const pageHref = (n: number) =>
    n === 1 ? { pathname: "/articles" } : { pathname: "/articles", query: { page: String(n) } };

  return (
    <div className="mx-auto max-w-312 px-6 pb-24 pt-8 md:px-12 md:pt-12">
      <div className="mb-10 flex flex-col gap-3 md:mb-14">
        <h1 className="font-display text-5xl leading-none tracking-tight md:text-7xl">{t("title")}</h1>
        <p className="max-w-xl text-lg text-cocoa-soft">{t("intro")}</p>
      </div>

      {articles.length === 0 ? (
        <p className="rounded-3xl bg-milk px-6 py-16 text-center text-cocoa-soft">{t("empty")}</p>
      ) : (
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => {
            const img = strapiMedia(article.cover?.url);

            return (
              <Link key={article.id} href={`/articles/${article.slug}`} className="group flex flex-col gap-4">
                <div className="relative aspect-4/3 overflow-hidden rounded-4xl bg-ribbon">
                  {img && (
                    <Image
                      src={img}
                      alt={article.cover?.alternativeText ?? ""}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="flex flex-col gap-2 px-1">
                  <time dateTime={article.publishedAt} className="text-sm text-cocoa-soft">
                    {format.dateTime(new Date(article.publishedAt), {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                  <h2 className="font-display text-2xl leading-tight group-hover:text-rose md:text-[28px]">
                    {article.title}
                  </h2>
                  {article.excerpt && <p className="line-clamp-3 text-cocoa-soft">{article.excerpt}</p>}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {pageCount > 1 && (
        <nav aria-label={t("pagination")} className="mt-16 flex items-center justify-center gap-3">
          {page > 1 && (
            <Link
              href={pageHref(page - 1)}
              className="flex h-12 items-center rounded-full border-[1.5px] border-cocoa px-6 font-semibold hover:bg-ribbon"
            >
              {t("previous")}
            </Link>
          )}
          <span className="px-3 text-cocoa-soft">{t("pageOf", { page, total: pageCount })}</span>
          {page < pageCount && (
            <Link
              href={pageHref(page + 1)}
              className="flex h-12 items-center rounded-full border-[1.5px] border-cocoa px-6 font-semibold hover:bg-ribbon"
            >
              {t("next")}
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}