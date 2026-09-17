import { getTranslations } from "next-intl/server";
import CartView from "@/components/CartView";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Cart" });

  return {
    title: `${t("title")} | Sweet Moment`,
    robots: { index: false },
  };
}

export default async function CartPage() {
  const t = await getTranslations("Cart");

  return (
    <div className="mx-auto max-w-312 px-6 pb-24 pt-8 md:px-12 md:pt-12">
      <h1 className="mb-8 font-display text-5xl leading-none tracking-tight md:mb-12 md:text-7xl">
        {t("title")}
      </h1>
      <CartView />
    </div>
  );
}