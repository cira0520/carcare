import { NextRequest, NextResponse } from "next/server";
import { destroySession } from "@/lib/auth/session";
import { routing } from "@/i18n/routing";

/**
 * Clears the web session then redirects to the login form.
 * Cookie mutation must happen in a Route Handler (not a Server Component page).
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

  const target = new URL(`/${locale}/login`, request.url);
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    target.searchParams.set("next", next);
  }

  return NextResponse.redirect(target);
}
