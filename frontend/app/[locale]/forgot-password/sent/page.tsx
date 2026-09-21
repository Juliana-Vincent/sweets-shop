import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { RESET_EMAIL_COOKIE } from "@/lib/auth";

export const metadata = { robots: { index: false } };

export default async function ResetSentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const email = (await cookies()).get(RESET_EMAIL_COOKIE)?.value;

  // Opened directly or after the cookie expired
  if (!email) redirect({ href: "/forgot-password", locale });

  const t = await getTranslations("Auth");

  return (
    <div className="mx-auto max-w-md px-6 pb-24 pt-10 md:pt-16">
      <h1 className="mb-6 font-display text-5xl leading-none tracking-tight">{t("resetSentTitle")}</h1>

      <div className="flex flex-col gap-4 rounded-[28px] bg-milk p-6">
        <p>
          {t.rich("resetSentTo", {
            email: () => <strong className="break-all">{email}</strong>,
          })}
        </p>
        <p className="text-sm text-cocoa-soft">{t("resetSentHint")}</p>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/login"
          className="flex h-14 items-center justify-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95"
        >
          {t("backToSignIn")}
        </Link>
        <Link
          href="/forgot-password"
          className="flex h-14 items-center justify-center rounded-full border-[1.5px] border-cocoa px-8 font-semibold"
        >
          {t("wrongEmail")}
        </Link>
      </div>
    </div>
  );
}