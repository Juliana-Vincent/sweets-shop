import Image from "next/image";
import { notFound } from "next/navigation";
import { getAboutPage, strapiMedia } from "@/lib/strapi";
import RichText from "@/components/RichText";
import Sections from "@/components/sections/Sections";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const about = await getAboutPage(locale);
  if (!about) return {};

  return {
    title: `${about.title} | Sweet Moment`,
    description: about.intro ?? undefined,
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const about = await getAboutPage(locale);
  if (!about) notFound();

  const img = strapiMedia(about.image?.url);

  return (
    <>
      {/*
        Phone/tablet: title → image → text, stacked.
        Desktop (lg): text on the left, image on the right. The image starts level with the
        title and stays in place (sticky) while only the text column scrolls.
      */}
      <section className="mx-auto grid max-w-360 items-start gap-10 px-6 pb-16 pt-8 md:px-12 md:pb-24 md:pt-12 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-10 lg:px-24">
        <div className="flex flex-col gap-6 lg:col-start-1 lg:row-start-1">
          <h1 className="font-display text-5xl leading-none tracking-tight text-balance hyphens-auto md:text-6xl xl:text-7xl">
            {about.title}
          </h1>
          {about.intro && <p className="max-w-lg text-lg leading-relaxed text-cocoa-soft md:text-xl">{about.intro}</p>}
        </div>

        {img && (
          // lg:row-[1/3] = spans both rows of the left column, so it can stay sticky the whole way down.
          // top-28 = just below the header (92px) plus a little air.
          <div className="relative mx-auto aspect-square w-full max-w-xl overflow-hidden rounded-4xl bg-ribbon md:rounded-[44px] lg:sticky lg:top-28 lg:col-start-2 lg:row-[1/3] lg:max-w-none">
            <Image
              src={img}
              alt={about.image?.alternativeText ?? ""}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, (min-width: 640px) 576px, 100vw"
              className="object-cover"
            />
          </div>
        )}

        {about.content && (
          // Same left edge as the title (no centring), filling the column
          <div className="prose prose-lg prose-sweet max-w-none lg:col-start-1 lg:row-start-2">
            <RichText content={about.content} />
          </div>
        )}
      </section>

      {about.sections && about.sections.length > 0 && <Sections sections={about.sections} />}
    </>
  );
}