import { Fraunces, Figtree } from "next/font/google";
import type { ReactNode } from "react";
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

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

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
    <html lang={locale} className={`${fraunces.variable} ${figtree.variable}`}>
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