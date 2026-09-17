"use client";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="flex gap-0.5 rounded-full bg-milk p-0.5 text-[13px] font-semibold">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => router.replace(pathname, { locale: l })}
          aria-current={l === locale ? "true" : undefined}
          className={`h-9 min-w-10 rounded-full uppercase ${
            l === locale ? "bg-cocoa text-milk" : "text-cocoa"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}