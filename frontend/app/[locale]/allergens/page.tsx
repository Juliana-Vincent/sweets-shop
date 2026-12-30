import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getAllergens, strapiMedia } from "@/lib/strapi";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Allergens" });
  return { title: `${t("title")} | Sweet Moment`, description: t("intro") };
}

export default async function AllergensPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Allergens" });
  const allergens = (await getAllergens(locale)) ?? [];

  return (
    // Desktop: the title stays in place on the left while the list scrolls on the right
    <div className="mx-auto grid max-w-360 items-start gap-10 px-6 pb-24 pt-8 md:px-12 md:pt-12 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:px-24">
      <div className="flex flex-col gap-4 lg:sticky lg:top-28">
        <h1 className="font-display text-5xl leading-none tracking-tight md:text-6xl xl:text-7xl">{t("title")}</h1>
        <p className="max-w-md text-lg leading-relaxed text-cocoa-soft">{t("intro")}</p>
      </div>

      {allergens.length === 0 ? (
        <p className="rounded-3xl bg-milk px-6 py-16 text-center text-cocoa-soft">{t("empty")}</p>
      ) : (
        // divide-y draws the line between items
        <ul className="divide-y divide-line border-y border-line">
          {allergens.map((allergen) => {
            const icon = strapiMedia(allergen.icon?.url);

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
