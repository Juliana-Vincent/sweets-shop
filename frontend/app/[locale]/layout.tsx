import { Fraunces, Figtree, Lora, Nunito } from "next/font/google";
import type { ReactNode } from "react";
import type { Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { getGlobal } from "@/lib/strapi";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "../globals.css";
import CartHydration from "@/components/CartHydration";

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fraunces",
  axes: ["SOFT", "opsz"],
});

const figtree = Figtree({
  subsets: ["latin", "latin-ext"],
  variable: "--font-figtree",
});

const lora = Lora({
  subsets: ["latin", "cyrillic"],
  variable: "--font-lora",
  preload: false,
});

const nunito = Nunito({
  subsets: ["latin", "cyrillic"],
  variable: "--font-nunito",
  preload: false,
});

// Colours the browser's own bar (e.g. Chrome on Android) in the site's background colour
export const viewport: Viewport = {
  themeColor: "#F9EAE3",
};

export const metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const global = await getGlobal(locale);

  return (
    <html lang={locale}
      className={`${fraunces.variable} ${figtree.variable} ${lora.variable} ${nunito.variable} ${
        locale === "uk" ? "locale-uk" : ""
      }`}
    >
      <body className="flex min-h-dvh flex-col">
        <CartHydration />
        <NextIntlClientProvider>
          <Header global={global} />
          <main className="flex-1">{children}</main>
          <Footer global={global} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

