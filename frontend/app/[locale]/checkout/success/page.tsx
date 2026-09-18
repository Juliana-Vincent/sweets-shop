import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ClearCart from "@/components/ClearCart";

export const metadata = { robots: { index: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const t = await getTranslations("Checkout.success");
  const orderNumber = order && /^SM-[A-Z0-9]{6}$/.test(order) ? order : null;

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-6 py-24 text-center md:py-32">
      <ClearCart />
      <h1 className="font-display text-5xl leading-tight md:text-6xl">{t("title")}</h1>
      {orderNumber && (
        <p className="rounded-full bg-milk px-6 py-3 text-lg font-semibold">
          {t("number", { number: orderNumber })}
        </p>
      )}
      <p className="text-lg text-cocoa-soft">{t("text")}</p>
      <Link
        href="/"
        className="flex h-14 items-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
      >
        {t("home")}
      </Link>
    </section>
  );
}