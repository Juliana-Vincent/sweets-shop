"use client";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { useAlternates } from "@/lib/alternates-store";

const labels: Record<string, { short: string; name: string }> = {
  cs: { short: "CZ", name: "Čeština" },
  en: { short: "EN", name: "English" },
  uk: { short: "UA", name: "Українська" },
};

// "text" = plain language names (footer), default = the pill with CZ / EN / UA (header, menu)
export default function LanguageSwitcher({ variant = "pill" }: { variant?: "pill" | "text" }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const alternates = useAlternates((s) => s.alternates);
  const fallback = useAlternates((s) => s.fallback);

  function switchTo(target: string) {
    if (alternates) {
      router.replace(alternates[target] ?? fallback ?? "/", { locale: target });
      return;
    }
    router.replace(pathname, { locale: target });
  }

  if (variant === "text") {
    return (
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {routing.locales.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            onClick={() => switchTo(l)}
            aria-current={l === locale ? "true" : undefined}
            className={l === locale ? "font-semibold text-cocoa" : "hover:text-rose"}
          >
            {labels[l].name}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-0.5 rounded-full bg-milk p-0.5 text-[13px] font-semibold">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          onClick={() => switchTo(l)}
          aria-label={labels[l].name}
          aria-current={l === locale ? "true" : undefined}
          className={`h-9 min-w-10 rounded-full ${l === locale ? "bg-cocoa text-milk" : "text-cocoa"}`}
        >
          {labels[l].short}
        </button>
      ))}
    </div>
  );
}