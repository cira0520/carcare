import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/api/admin-auth";
import { createAdminBootstrapTicket } from "@/features/admin/auth/bootstrap-ticket";
import { jsonError } from "@/lib/api/auth";
import { routing } from "@/i18n/routing";

function resolveLocale(value: unknown): string {
  if (
    typeof value === "string" &&
    routing.locales.includes(value as (typeof routing.locales)[number])
  ) {
    return value;
  }
  return routing.defaultLocale;
}

/**
 * Authenticated mobile clients mint a short-lived single-use bootstrap ticket
 * (Bearer session). The ticket is later POSTed to /bootstrap to set the cookie.
 */
export async function POST(request: Request) {
  const auth = await requireApiAdmin(request);
  if (auth.error) return auth.error;

  let locale: (typeof routing.locales)[number] = routing.defaultLocale;
  try {
    const body = (await request.json().catch(() => ({}))) as {
      locale?: string;
    };
    locale = resolveLocale(body.locale) as (typeof routing.locales)[number];
  } catch {
    locale = routing.defaultLocale;
  }

  const { ticket, expiresAt } = await createAdminBootstrapTicket({
    adminId: auth.admin.id,
    locale,
  });

  return NextResponse.json({
    data: {
      ticket,
      expiresAt: expiresAt.toISOString(),
      exchangePath: "/api/v1/admin/session/bootstrap",
    },
  });
}

export async function GET() {
  return jsonError(
    "method_not_allowed",
    405,
    "Use POST with Authorization Bearer to mint a bootstrap ticket",
  );
}
