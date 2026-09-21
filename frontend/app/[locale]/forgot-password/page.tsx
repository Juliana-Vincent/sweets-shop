import { getTranslations } from "next-intl/server";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: `${t("forgotPassword")} | Sweet Moment`, robots: { index: false } };
}

export default async function ForgotPasswordPage() {
  const t = await getTranslations("Auth");

  return (
    <div className="mx-auto max-w-md px-6 pb-24 pt-10 md:pt-16">
      <h1 className="mb-2 font-display text-5xl leading-none tracking-tight">{t("forgotPassword")}</h1>
      <p className="mb-8 text-cocoa-soft">{t("forgotIntro")}</p>
      <ForgotPasswordForm />
    </div>
  );
}