import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DAYS,
  adminSessionCookieOptions,
} from "@/features/admin/auth/cookies";
import { bearerToken } from "@/lib/api/admin-auth";
import { getAdminSessionUserFromToken } from "@/features/admin/auth/session";
import { jsonError } from "@/lib/api/auth";
import { routing } from "@/i18n/routing";

function resolveLocale(value: string | null): string {
  if (
    value &&
    routing.locales.includes(value as (typeof routing.locales)[number])
  ) {
    return value;
  }
  return routing.defaultLocale;
}

export async function GET(request: Request) {
  const token = bearerToken(request);
  if (!token) {
    return jsonError("unauthorized", 401, "Missing admin token");
  }

  const admin = await getAdminSessionUserFromToken(token);
  if (!admin) {
    return jsonError("unauthorized", 401, "Invalid or expired admin session");
  }

  const url = new URL(request.url);
  const locale = resolveLocale(url.searchParams.get("locale"));
  const response = NextResponse.redirect(
    new URL(`/${locale}/admin`, request.url),
  );
  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    token,
    adminSessionCookieOptions(ADMIN_SESSION_DAYS * 24 * 60 * 60),
  );
  return response;
}
