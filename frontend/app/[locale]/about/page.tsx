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
      <section className="mx-auto grid max-w-360 items-center gap-10 px-6 pb-16 pt-8 md:grid-cols-2 md:gap-16 md:px-24 md:pb-24 md:pt-12">
        <div className="flex flex-col gap-6">
          <h1 className="font-display text-5xl leading-none tracking-tight md:text-7xl">{about.title}</h1>
          {about.intro && <p className="max-w-lg text-lg leading-relaxed text-cocoa-soft md:text-xl">{about.intro}</p>}
        </div>

        {img && (
          <div className="relative aspect-4/5 overflow-hidden rounded-4xl bg-ribbon md:rounded-[44px]">
            <Image
              src={img}
              alt={about.image?.alternativeText ?? ""}
              fill
              priority
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </section>

      {about.content && (
        <section className="px-6 pb-16 md:pb-24">
          <div className="prose prose-lg prose-sweet mx-auto max-w-180">
            <RichText content={about.content} />
          </div>
        </section>
      )}

      {about.sections && about.sections.length > 0 && <Sections sections={about.sections} />}
    </>
  );
}