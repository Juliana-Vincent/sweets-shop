import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ResetPasswordForm from "@/components/ResetPasswordForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: `${t("newPassword")} | Sweet Moment`, robots: { index: false } };
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  const t = await getTranslations("Auth");

  if (!code) {
    return (
      <div className="mx-auto max-w-md px-6 pb-24 pt-10 md:pt-16">
        <h1 className="mb-2 font-display text-5xl leading-none tracking-tight">{t("newPassword")}</h1>
        <p className="mb-6 text-cocoa-soft">{t("errors.code")}</p>
        <Link
          href="/forgot-password"
          className="flex h-14 w-fit items-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
        >
          {t("requestNewLink")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-6 pb-24 pt-10 md:pt-16">
      <h1 className="mb-2 font-display text-5xl leading-none tracking-tight">{t("newPassword")}</h1>
      <p className="mb-8 text-cocoa-soft">{t("resetIntro")}</p>
      <ResetPasswordForm code={code} />
    </div>
  );
}