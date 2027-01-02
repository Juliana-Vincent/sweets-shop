"use client";
import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { subscribeAction } from "@/lib/newsletter-actions";

export default function NewsletterForm() {
  const t = useTranslations("Newsletter");
  const locale = useLocale();
  const [state, action, pending] = useActionState(subscribeAction, { status: "idle" });

  if (state.status === "ok") {
    return (
      <p role="status" className="rounded-3xl bg-milk px-5 py-4 font-semibold">
        {t("success")}
      </p>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          type="email"
          name="email"
          autoComplete="email"
          aria-label={t("label")}
          aria-invalid={state.error === "email" || undefined}
          aria-describedby={state.error ? "newsletter-error" : undefined}
          placeholder={t("placeholder")}
          defaultValue={state.email}
          className="h-13.5 w-full min-w-0 rounded-full border-[1.5px] border-[#D9B8AE] bg-milk px-5.5 text-base placeholder:text-cocoa-soft/70 aria-invalid:border-rose sm:flex-1"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-13.5 shrink-0 rounded-full bg-cocoa px-6.5 font-semibold text-milk hover:brightness-110 disabled:opacity-60"
        >
          {pending ? t("sending") : t("submit")}
        </button>
      </div>

      {state.error && (
        <p id="newsletter-error" role="alert" className="text-sm font-medium text-rose">
          {t(`errors.${state.error}`)}
        </p>
      )}
    </form>
  );
}
