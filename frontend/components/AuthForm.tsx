"use client";
import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { loginAction, registerAction, type AuthState } from "@/lib/auth-actions";

const inputClass =
  "h-14 w-full rounded-2xl border-[1.5px] border-line bg-milk px-4 text-base outline-none focus:border-rose aria-invalid:border-rose";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const isRegister = mode === "register";
  const [fullName, setFullName] = useState("");

  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    isRegister ? registerAction : loginAction,
    {},
  );

  // Kept in state so a failed submit doesn't wipe what was typed
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isInvalid = (name: string) => state.fields?.includes(name) ?? false;
  const aria = (name: string) => ({
    "aria-invalid": isInvalid(name) || undefined,
    "aria-describedby": isInvalid(name) ? `${name}-error` : undefined,
  });
  const errorText = (name: string) =>
    isInvalid(name) ? (
      <p id={`${name}-error`} className="text-sm font-medium text-rose">
        {t(`errors.${name}`)}
      </p>
    ) : null;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      {isRegister && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fullName" className="font-medium">{t("fullName")}</label>
          <input
            id="fullName"
            name="fullName"
            autoComplete="name"
            required
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
            {...aria("fullName")}
          />
          {errorText("fullName")}
        </div>
      )}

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
          {...aria("email")}
        />
        {errorText("email")}
      </div>

      {isRegister && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="phone" className="font-medium">{t("phone")}</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
            {...aria("phone")}
          />
          {errorText("phone")}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="font-medium">{t("password")}</label>

        <div style={{ position: "relative" }}>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
            minLength={isRegister ? 8 : undefined}
            maxLength={200}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ paddingRight: 62 }}
            className={inputClass}
            {...aria("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            aria-pressed={showPassword}
            style={{ position: "absolute", top: 8, right: 14 }}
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

        {!isRegister && (
          <Link href="/forgot-password" className="-mt-2 self-start text-sm font-semibold text-rose underline underline-offset-4">
            {t("forgotPassword")}
          </Link>
        )}
      </div>

      {isRegister && (
        <div className="flex flex-col gap-1.5">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="terms" required className="mt-1 size-5 accent-rose" {...aria("terms")} />
            <span>
              {t.rich("terms", {
                link: (chunks) => (
                  <Link href="/terms" className="font-semibold text-rose underline underline-offset-4">
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>
          {errorText("terms")}
        </div>
      )}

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
        {pending ? t("submitting") : isRegister ? t("createAccount") : t("signIn")}
      </button>

      <p className="text-center text-cocoa-soft">
        {isRegister ? (
          <>
            {t("haveAccount")}{" "}
            <Link href="/login" className="font-semibold text-rose underline underline-offset-4">
              {t("signIn")}
            </Link>
          </>
        ) : (
          <>
            {t("noAccount")}{" "}
            <Link href="/register" className="font-semibold text-rose underline underline-offset-4">
              {t("createAccount")}
            </Link>
          </>
        )}
      </p>
    </form>
  );
}