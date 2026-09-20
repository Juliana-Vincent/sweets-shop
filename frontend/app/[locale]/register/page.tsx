import { redirect } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { getUser } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: `${t("createAccount")} | Sweet Moment`, robots: { index: false } };
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (await getUser()) redirect({ href: "/account", locale });

  const t = await getTranslations("Auth");

  return (
    <div className="mx-auto max-w-md px-6 pb-24 pt-10 md:pt-16">
      <h1 className="mb-2 font-display text-5xl leading-none tracking-tight">{t("createAccount")}</h1>
      <p className="mb-8 text-cocoa-soft">{t("registerIntro")}</p>
      <AuthForm mode="register" />
    </div>
  );
}