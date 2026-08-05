import { NextRequest, NextResponse } from "next/server";
import { destroySession } from "@/lib/auth/session";
import { routing } from "@/i18n/routing";

function publicOrigin(request: NextRequest): string {
  const env = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (env && !/0\.0\.0\.0|127\.0\.0\.1/.test(env)) {
    // Prefer configured public URL in production.
    if (process.env.NODE_ENV === "production") return env;
  }
  if (env && !env.includes("0.0.0.0")) return env;

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  if (forwardedHost && !forwardedHost.includes("0.0.0.0")) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  const host = request.headers.get("host");
  if (host && !host.startsWith("0.0.0.0")) {
    const proto = request.nextUrl.protocol === "https:" ? "https" : "http";
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

/**
 * Clears the web session then redirects to the login form.
 * Prefer linking to /login directly; this route remains for explicit re-auth.
 */
export async function GET(request: NextRequest) {
  await destroySession();

  const url = request.nextUrl;
  const localeParam = url.searchParams.get("locale");
  const locale =
    localeParam &&
    routing.locales.includes(localeParam as (typeof routing.locales)[number])
      ? localeParam
      : routing.defaultLocale;
  const next = url.searchParams.get("next");

  const target = new URL(`/${locale}/login`, publicOrigin(request));
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    target.searchParams.set("next", next);
  }

  return NextResponse.redirect(target);
}
