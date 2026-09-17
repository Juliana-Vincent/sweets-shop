"use client";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("Error");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-6 py-24 text-center md:py-32">
      <h1 className="font-display text-4xl leading-tight md:text-6xl">{t("title")}</h1>
      <p className="text-lg text-cocoa-soft">{t("text")}</p>
      <button
        type="button"
        onClick={reset}
        className="flex h-14 items-center justify-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
      >
        {t("retry")}
      </button>
    </section>
  );
}