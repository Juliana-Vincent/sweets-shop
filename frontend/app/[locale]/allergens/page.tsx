import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getAllergens, getAllergensPage, strapiMedia } from "@/lib/strapi";

type Props = { params: Promise<{ locale: string }> };

// Texts come from Strapi (AllergensPage). Anything not filled in there falls back to messages/*.json
async function getTexts(locale: string) {
  const [t, page] = await Promise.all([
    getTranslations({ locale, namespace: "Allergens" }),
    getAllergensPage(locale),
  ]);
  return {
    title: page?.title || t("title"),
    regulation: page?.regulation || t("regulation"),
    intro: page?.intro || t("intro"),
    empty: t("empty"),
  };
}

// Our own icons for the 14 EU allergens: public/allergens/1.svg … 14.svg
const bundledIcon = (code: number) => (code >= 1 && code <= 14 ? `/allergens/${code}.svg` : null);

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const texts = await getTexts(locale);
  return { title: `${texts.title} | Sweet Moment`, description: texts.intro };
}

export default async function AllergensPage({ params }: Props) {
  const { locale } = await params;
  const [texts, list] = await Promise.all([getTexts(locale), getAllergens(locale)]);
  const allergens = list ?? [];

  return (
    // Desktop: the title stays in place on the left while the list scrolls on the right
    <div className="mx-auto grid max-w-360 items-start gap-10 px-6 pb-24 pt-8 md:px-12 md:pt-12 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:px-24">
      <div className="flex flex-col gap-4 lg:sticky lg:top-28">
        <h1 className="font-display text-5xl leading-none tracking-tight md:text-6xl xl:text-7xl">{texts.title}</h1>
        <p className="max-w-md text-sm leading-relaxed text-cocoa-soft">{texts.regulation}</p>
        <p className="max-w-md text-lg leading-relaxed text-cocoa-soft">{texts.intro}</p>
      </div>

      {allergens.length === 0 ? (
        <p className="rounded-3xl bg-milk px-6 py-16 text-center text-cocoa-soft">{texts.empty}</p>
      ) : (
        // divide-y draws the line between items
        <ul className="divide-y divide-line border-y border-line">
          {allergens.map((allergen) => {
            // An icon uploaded in Strapi wins over the bundled one
            const icon = strapiMedia(allergen.icon?.url) ?? bundledIcon(allergen.code);

            return (
              <li key={allergen.id} className="flex items-center gap-4 py-6 sm:gap-6">
                <span className="flex size-11 shrink-0 items-center justify-center self-start rounded-full bg-cocoa font-bold tabular-nums text-milk">
                  {allergen.code}
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5 self-start pt-1.5">
                  <h2 className="font-display text-2xl leading-tight wrap-break-word">{allergen.name}</h2>
                  {allergen.description && (
                    <p className="whitespace-pre-line leading-relaxed text-cocoa-soft">{allergen.description}</p>
                  )}
                </div>

                {icon && (
                  // alt="": the icon only repeats the name next to it
                  <Image src={icon} alt="" width={64} height={64} className="size-14 shrink-0 object-contain sm:size-16" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
