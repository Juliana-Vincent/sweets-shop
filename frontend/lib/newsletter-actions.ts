"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { rateLimit } from "./rate-limit";
import { addSubscriber } from "./newsletter";

export type NewsletterState = {
  status: "idle" | "ok" | "error";
  error?: "email" | "rate" | "generic";
  email?: string; // sent back so the field isn't emptied after a mistake
};

const emailSchema = z.email().max(200);

export async function subscribeAction(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  // Hidden field people can't see; only bots fill it in
  if (formData.get("website")) return { status: "ok" };

  if (!emailSchema.safeParse(email).success) return { status: "error", error: "email", email };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`newsletter:${ip}`).allowed) return { status: "error", error: "rate", email };

  const value = String(formData.get("locale") ?? "");
  try {
    await addSubscriber(email, hasLocale(routing.locales, value) ? value : routing.defaultLocale);
    return { status: "ok" };
  } catch (error) {
    console.error("Newsletter signup failed:", error);
    return { status: "error", error: "generic", email };
  }
}
