import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const password = process.env.PREVIEW_PASSWORD;
  const isStripeWebhook = request.nextUrl.pathname.endsWith("/api/stripe/webhook");

  // Only locked when PREVIEW_PASSWORD is set (staging). Locally and in production it's off.
  if (password && !isStripeWebhook) {
    const expected = "Basic " + btoa(`${process.env.PREVIEW_USER ?? "preview"}:${password}`);
    if (request.headers.get("authorization") !== expected) {
      return new NextResponse("Password required", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Sweet Moment preview"' },
      });
    }
  }

  const response = intl(request);
  if (password) response.headers.set("X-Robots-Tag", "noindex, nofollow"); 
  return response;
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};