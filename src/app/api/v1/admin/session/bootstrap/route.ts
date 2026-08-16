import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DAYS,
  adminSessionCookieOptions,
} from "@/features/admin/auth/cookies";
import { consumeAdminBootstrapTicket } from "@/features/admin/auth/bootstrap-ticket";
import { createAdminSession } from "@/features/admin/auth/session";
import { jsonError } from "@/lib/api/auth";
import { routing } from "@/i18n/routing";

function resolveLocale(value: string | null | undefined): string {
  if (
    value &&
    routing.locales.includes(value as (typeof routing.locales)[number])
  ) {
    return value;
  }
  return routing.defaultLocale;
}

function htmlRedirect(locale: string, target: string) {
  const safeTarget = JSON.stringify(target);
  return `<!DOCTYPE html>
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
}

/**
 * GET is intentionally unsupported for session tokens.
 * Long-lived admin tokens must never appear in query strings.
 */
export async function GET() {
  return jsonError(
    "method_not_allowed",
    405,
    "Admin session bootstrap requires POST with a short-lived ticket",
  );
}

/**
 * Exchange a short-lived, single-use bootstrap ticket for an HttpOnly admin
 * session cookie. Ticket is created via POST /ticket with Bearer auth.
 */
export async function POST(request: Request) {
  let ticket: string | null = null;
  let localeOverride: string | null = null;

  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as {
        ticket?: string;
        locale?: string;
      };
      ticket = typeof body.ticket === "string" ? body.ticket : null;
      localeOverride =
        typeof body.locale === "string" ? body.locale : null;
    } else {
      const form = await request.formData();
      ticket = String(form.get("ticket") || "") || null;
      localeOverride = String(form.get("locale") || "") || null;
    }
  } catch {
    return jsonError("invalid_body", 400, "Invalid bootstrap body");
  }

  const consumed = await consumeAdminBootstrapTicket(ticket);
  if (!consumed) {
    return jsonError(
      "unauthorized",
      401,
      "Invalid, expired, or already used bootstrap ticket",
    );
  }

  const locale = resolveLocale(localeOverride || consumed.locale);
  // Mint a fresh web session cookie — do not echo any raw ticket/token.
  const sessionToken = await createAdminSession(consumed.adminId, undefined, {
    setCookie: false,
  });

  const target = `/${locale}/admin`;
  const response = new NextResponse(htmlRedirect(locale, target), {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    sessionToken,
    adminSessionCookieOptions(ADMIN_SESSION_DAYS * 24 * 60 * 60),
  );
  return response;
}
