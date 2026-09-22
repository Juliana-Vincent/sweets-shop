import Image from "next/image";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getArticle, getLocalizedSlugs, strapiMedia } from "@/lib/strapi";
import { buildAlternates, toLanguages } from "@/lib/alternates";
import RichText from "@/components/RichText";
import SetAlternates from "@/components/SetAlternates";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function articleAlternates(documentId: string) {
  return buildAlternates(await getLocalizedSlugs("articles", documentId), (slug) => ({
    pathname: `/articles/${slug}`,
  }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const article = await getArticle(locale, slug);
  if (!article) return {};

  const image = strapiMedia(article.cover?.url);
  const alternates = await articleAlternates(article.documentId);

  return {
    title: `${article.title} | Sweet Moment`,
    description: article.excerpt ?? undefined,
    openGraph: {
      type: "article",
      publishedTime: article.publishedAt,
      images: image ? [image] : undefined,
    },
    alternates: { languages: toLanguages(alternates) },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  const article = await getArticle(locale, slug);
  if (!article) notFound();

  const t = await getTranslations("Articles");
  const format = await getFormatter();
  const alternates = await articleAlternates(article.documentId);
  const img = strapiMedia(article.cover?.url);

  return (
    <article className="mx-auto max-w-225 px-6 pb-24 pt-6 md:px-12 md:pt-10">
      <SetAlternates alternates={alternates} fallback={{ pathname: "/articles" }} />

      <Link href="/articles" className="mb-8 inline-flex font-semibold text-rose underline-offset-4 hover:underline">
        ← {t("back")}
      </Link>

      <header className="mb-10 flex flex-col gap-4">
        <time dateTime={article.publishedAt} className="text-cocoa-soft">
          {format.dateTime(new Date(article.publishedAt), {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </time>
        <h1 className="font-display text-4xl leading-tight tracking-tight md:text-6xl">{article.title}</h1>
        {article.excerpt && <p className="text-xl leading-relaxed text-cocoa-soft">{article.excerpt}</p>}
      </header>

      {img && (
        <div className="relative mb-12 aspect-16/10 overflow-hidden rounded-4xl bg-ribbon md:rounded-[44px]">
          <Image
            src={img}
            alt={article.cover?.alternativeText ?? ""}
            fill
            priority
            sizes="(min-width: 900px) 900px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <div className="prose prose-lg prose-sweet mx-auto max-w-180">
        <RichText content={article.content} />
      </div>
    </article>
  );
}