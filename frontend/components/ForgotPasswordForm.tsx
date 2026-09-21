"use client";
import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { forgotPasswordAction, type AuthState } from "@/lib/auth-actions";

const inputClass =
  "h-14 w-full rounded-2xl border-[1.5px] border-line bg-milk px-4 text-base outline-none focus:border-rose aria-invalid:border-rose";

export default function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const [email, setEmail] = useState("");

  const [state, formAction, pending] = useActionState<AuthState, FormData>(forgotPasswordAction, {});

  const invalid = state.fields?.includes("email") ?? false;
  const notFound = state.error === "notFound";

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="font-medium">{t("email")}</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={200}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "email-error" : undefined}
        />
        {invalid && (
          <p id="email-error" className="text-sm font-medium text-rose">
            {notFound ? (
              <>
                {t("errors.notFound")}{" "}
                <Link href="/register" className="underline underline-offset-4">
                  {t("createAccount")}
                </Link>
              </>
            ) : (
              t("errors.email")
            )}
          </p>
        )}
      </div>

      {state.error && !state.fields?.length && (
        <p role="alert" className="rounded-2xl bg-ribbon px-4 py-3 text-sm font-medium">
          {t(`errors.${state.error}`)}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex h-14 items-center justify-center rounded-full bg-rose px-8 font-semibold text-white hover:brightness-95 disabled:opacity-50"
      >
        {pending ? t("submitting") : t("sendReset")}
      </button>

      <p className="text-center text-cocoa-soft">
        <Link href="/login" className="font-semibold text-rose underline underline-offset-4">
          {t("backToSignIn")}
        </Link>
      </p>
    </form>
  );
}