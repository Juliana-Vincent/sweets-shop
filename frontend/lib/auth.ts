import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";

const STRAPI_URL = process.env.STRAPI_URL!;
const COOKIE = "sm_session";
export const RESET_EMAIL_COOKIE = "sm_reset_email";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days, same as Strapi's JWT

export type SessionUser = {
  id: number;
  documentId: string;
  username: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  marketingConsent: boolean;
};

export async function setSession(jwt: string) {
  const store = await cookies();
  store.set(COOKIE, jwt, {
    httpOnly: true, // JavaScript in the browser can never read it
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getToken() {
  const store = await cookies();
  return store.get(COOKIE)?.value ?? null;
}

// cache() means one request per render, even if several components ask
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const token = await getToken();
  if (!token) return null;

  const res = await fetch(`${STRAPI_URL}/api/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) return null; // expired or invalid token
  return (await res.json()) as SessionUser;
});

export type AuthError = "credentials" | "taken" | "invalid" | "rate" | "code" | "notFound" | "generic";

type StrapiAuthResponse = {
  jwt?: string;
  user?: SessionUser;
  error?: { message?: string };
};

async function authRequest(path: string, body: unknown) {
  const res = await fetch(`${STRAPI_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  return { ok: res.ok, status: res.status, json: (await res.json()) as StrapiAuthResponse };
}

export async function strapiLogin(email: string, password: string) {
  const { ok, json } = await authRequest("local", { identifier: email, password });
  if (ok && json.jwt) return { ok: true as const, jwt: json.jwt };

  console.error(`Strapi login failed: ${json.error?.message ?? "unknown error"}`);
  return { ok: false as const, error: "credentials" as AuthError };
}

export async function strapiRegister(
  email: string,
  password: string,
  fullName: string,
  phone: string,
) {
  const { ok, json } = await authRequest("local/register", {
    username: email, // Strapi requires a username; the email is unique anyway
    email,
    password,
    fullName,
    phone,
  });

  if (ok && json.jwt) return { ok: true as const, jwt: json.jwt };

  const message = json.error?.message ?? "unknown error";
  console.error(`Strapi register failed: ${message}`);

  const lower = message.toLowerCase();
  const alreadyTaken = lower.includes("taken") || lower.includes("already");
  return { ok: false as const, error: (alreadyTaken ? "taken" : "generic") as AuthError };
}

export async function strapiForgotPassword(email: string) {
  const res = await fetch(`${STRAPI_URL}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
    cache: "no-store",
  });

  if (!res.ok) console.error(`Strapi forgot-password failed: ${await res.text()}`);
  return res.ok;
}

export async function userExists(email: string) {
  const params = new URLSearchParams({
    "filters[email][$eqi]": email,
    "fields[0]": "id",
    "pagination[limit]": "1",
  });

  const res = await fetch(`${STRAPI_URL}/api/users?${params}`, {
    headers: { Authorization: `Bearer ${process.env.STRAPI_ORDERS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Strapi ${res.status} checking user: ${await res.text()}`);

  const users = (await res.json()) as unknown[];
  return users.length > 0;
}

export async function strapiResetPassword(code: string, password: string) {
  const { ok, json } = await authRequest("reset-password", {
    code,
    password,
    passwordConfirmation: password,
  });

  if (ok && json.jwt) return { ok: true as const, jwt: json.jwt };

  const message = json.error?.message ?? "unknown error";
  console.error(`Strapi reset-password failed: ${message}`);
  return { ok: false as const, error: "code" as AuthError };
}