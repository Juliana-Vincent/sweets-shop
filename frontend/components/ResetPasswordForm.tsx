"use client";
import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { resetPasswordAction, type AuthState } from "@/lib/auth-actions";

const inputClass =
  "h-14 w-full rounded-2xl border-[1.5px] border-line bg-milk px-4 text-base outline-none focus:border-rose aria-invalid:border-rose";

export default function ResetPasswordForm({ code }: { code: string }) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [state, formAction, pending] = useActionState<AuthState, FormData>(resetPasswordAction, {});

  const invalid = state.fields?.includes("password") ?? false;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="code" value={code} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="font-medium">{t("newPassword")}</label>

        <div style={{ position: "relative" }}>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={200}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ paddingRight: 92 }}
            className={inputClass}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? "password-error" : undefined}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            aria-pressed={showPassword}
            style={{ position: "absolute", top: 8, right: 44 }}
            className="flex size-10 items-center justify-center rounded-full text-cocoa-soft hover:bg-ribbon hover:text-cocoa"
          >
            {showPassword ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 3l18 18" />
                <path d="M10.6 5.2A9.9 9.9 0 0 1 12 5c5 0 9 4.5 9 7 0 .9-.5 2-1.4 3.1" />
                <path d="M6.3 6.7C3.9 8.2 3 10.2 3 12c0 2.5 4 7 9 7 1.9 0 3.5-.6 4.8-1.5" />
                <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12c0-2.5 4-7 9-7s9 4.5 9 7c0 2.5-4 7-9 7s-9-4.5-9-7z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        <p className="text-sm text-cocoa-soft">{t("passwordHint")}</p>
        {invalid && (
          <p id="password-error" className="text-sm font-medium text-rose">{t("errors.password")}</p>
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
        {pending ? t("submitting") : t("setPassword")}
      </button>

      <p className="text-center text-cocoa-soft">
        <Link href="/forgot-password" className="font-semibold text-rose underline underline-offset-4">
          {t("requestNewLink")}
        </Link>
      </p>
    </form>
  );
}