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

/**
 * Mobile WebView entry: validate Bearer token, set httpOnly admin cookie,
 * then land on the web admin panel.
 *
 * Uses a 200 HTML handoff (not 302) so Android WebView reliably stores
 * Set-Cookie before navigating — custom Authorization headers are often
 * dropped on redirects.
 */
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
  const target = `/${locale}/admin`;
  const safeTarget = JSON.stringify(target);

  const html = `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>CarCare Admin</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
      font-family:system-ui,sans-serif;background:#070a10;color:#e8eef8}
    p{opacity:.7;font-size:14px}
  </style>
</head>
<body>
  <p>Opening admin panel…</p>
  <script>location.replace(${safeTarget});</script>
</body>
</html>`;

  const response = new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    token,
    adminSessionCookieOptions(ADMIN_SESSION_DAYS * 24 * 60 * 60),
  );
  return response;
}
