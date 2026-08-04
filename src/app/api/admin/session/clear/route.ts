import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { ADMIN_SESSION_COOKIE } from "@/features/admin/auth/cookies";

/**
 * Clears a stale admin session cookie and sends the browser to login.
 * Used when the cookie exists but the DB session is revoked/expired —
 * otherwise middleware + panel shell can redirect-loop.
 */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("locale") || routing.defaultLocale;
  const locale = routing.locales.includes(
    raw as (typeof routing.locales)[number],
  )
    ? raw
    : routing.defaultLocale;

  const res = NextResponse.redirect(
    new URL(`/${locale}/admin/login`, request.url),
  );
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
