import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFoundPage() {
  const t = useTranslations("NotFound");

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-6 py-24 text-center md:py-32">
      <span className="font-display text-[120px] leading-none text-ribbon md:text-[180px]">404</span>
      <h1 className="font-display text-4xl leading-tight md:text-6xl">{t("title")}</h1>
      <p className="text-lg text-cocoa-soft">{t("text")}</p>
      <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Link
          href="/"
          className="flex h-14 items-center justify-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
        >
          {t("home")}
        </Link>
        <Link
          href="/products"
          className="flex h-14 items-center justify-center rounded-full border-[1.5px] border-cocoa px-8 font-semibold"
        >
          {t("catalog")}
        </Link>
      </div>
    </section>
  );
}