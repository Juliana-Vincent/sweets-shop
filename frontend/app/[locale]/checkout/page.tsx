import { getTranslations } from "next-intl/server";
import { getShopSettings } from "@/lib/strapi";
import { toPickupRules } from "@/lib/pickup";
import { toOrderRules, toSlots } from "@/lib/order-rules";
import { getUser } from "@/lib/auth";
import CheckoutForm from "@/components/CheckoutForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Checkout" });
  return { title: `${t("title")} | Sweet Moment`, robots: { index: false } };
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const { payment } = await searchParams;
  const t = await getTranslations("Checkout");

  const [settings, user] = await Promise.all([getShopSettings(), getUser()]);
  if (!settings) throw new Error("Shop settings are missing in Strapi");

  return (
    <div className="mx-auto max-w-312 px-6 pb-24 pt-8 md:px-12 md:pt-12">
      <h1 className="mb-8 font-display text-5xl leading-none tracking-tight md:mb-12 md:text-7xl">
        {t("title")}
      </h1>
      <CheckoutForm
        rules={toPickupRules(settings)}
        orderRules={toOrderRules(settings)}
        slots={toSlots(settings)}
        pickupAddress={settings.pickupAddress}
        paymentCancelled={payment === "cancelled"}
        defaults={{
          name: user?.fullName ?? "",
          email: user?.email ?? "",
          phone: user?.phone ?? "",
        }}
      />
    </div>
  );
}