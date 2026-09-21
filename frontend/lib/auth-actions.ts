"use server";
import { headers, cookies } from "next/headers";
import { z } from "zod";
import { hasLocale } from "next-intl";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { rateLimit } from "@/lib/rate-limit";
import {
  clearSession,
  setSession,
  strapiLogin,
  strapiRegister,
  strapiForgotPassword,
  strapiResetPassword,
  RESET_EMAIL_COOKIE,
  type AuthError,
  userExists,
} from "@/lib/auth";

export type AuthState = { error?: AuthError; fields?: string[] };

const loginSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(200),
});

const registerSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(8).max(200),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/),
  terms: z.literal(true),
});

async function clientKey(prefix: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return `${prefix}:${ip}`;
}

function localeOf(formData: FormData) {
  const value = String(formData.get("locale") ?? "");
  return hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = localeOf(formData);

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "invalid", fields: Object.keys(z.flattenError(parsed.error).fieldErrors) };
  }

  if (!rateLimit(await clientKey("login")).allowed) return { error: "rate" };

  const result = await strapiLogin(parsed.data.email, parsed.data.password);
  if (!result.ok) return { error: result.error };

    await setSession(result.jwt);
    redirect({ href: "/account", locale });
    return {};
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = localeOf(formData);

  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    terms: formData.get("terms") === "on",
  });

  if (!parsed.success) {
    return { error: "invalid", fields: Object.keys(z.flattenError(parsed.error).fieldErrors) };
  }

  if (!rateLimit(await clientKey("register"), 3).allowed) return { error: "rate" };

  const { email, password, fullName, phone } = parsed.data;
  const result = await strapiRegister(email, password, fullName, phone);
  if (!result.ok) return { error: result.error, fields: result.error === "taken" ? ["email"] : [] };

  await setSession(result.jwt);
  redirect({ href: "/account", locale });
  return {};
}

export async function logoutAction(formData: FormData) {
  const locale = localeOf(formData);
  await clearSession();
  redirect({ href: "/", locale });
}

const forgotSchema = z.object({ email: z.email().max(200) });

const resetSchema = z.object({
  code: z.string().min(10).max(500),
  password: z.string().min(8).max(200),
});

export async function forgotPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = localeOf(formData);

  const parsed = forgotSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: "invalid", fields: ["email"] };

  if (!rateLimit(await clientKey("forgot"), 5).allowed) return { error: "rate" };

  const email = parsed.data.email;

  try {
    if (!(await userExists(email))) return { error: "notFound", fields: ["email"] };
    if (!(await strapiForgotPassword(email))) return { error: "generic" };
  } catch (error) {
    console.error(error);
    return { error: "generic" };
  }

  const store = await cookies();
  store.set(RESET_EMAIL_COOKIE, email, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 10,
  });

  redirect({ href: "/forgot-password/sent", locale });
  return {};
}

export async function resetPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = localeOf(formData);

  const parsed = resetSchema.safeParse({
    code: formData.get("code"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "invalid", fields: Object.keys(z.flattenError(parsed.error).fieldErrors) };
  }

  if (!rateLimit(await clientKey("reset"), 5).allowed) return { error: "rate" };

  const result = await strapiResetPassword(parsed.data.code, parsed.data.password);
  if (!result.ok) return { error: result.error };

  await setSession(result.jwt);
  redirect({ href: "/account", locale });
  return {};
}