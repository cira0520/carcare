import { NextRequest, NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { SESSION_COOKIE } from "./lib/auth/cookies";
import { ADMIN_SESSION_COOKIE } from "./features/admin/auth/cookies";

const intlMiddleware = createIntlMiddleware(routing);

function stripLocale(pathname: string) {
  for (const locale of routing.locales) {
    if (pathname === `/${locale}`) return "/";
    if (pathname.startsWith(`/${locale}/`)) {
      return pathname.slice(locale.length + 1) || "/";
    }
  }
  return pathname;
}

function getLocaleFromPath(pathname: string) {
  const segment = pathname.split("/")[1];
  if (
    routing.locales.includes(segment as (typeof routing.locales)[number])
  ) {
    return segment;
  }
  return routing.defaultLocale;
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const pathWithoutLocale = stripLocale(pathname);
  const locale = getLocaleFromPath(pathname);
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const hasAdminSession = Boolean(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
  );

  const isAppRoute =
    pathWithoutLocale === "/app" || pathWithoutLocale.startsWith("/app/");
  const isWorkshopRoute =
    pathWithoutLocale === "/workshop" ||
    pathWithoutLocale.startsWith("/workshop/");
  const isAdminPanelRoute =
    pathWithoutLocale === "/admin" ||
    (pathWithoutLocale.startsWith("/admin/") &&
      !pathWithoutLocale.startsWith("/admin/login"));
  const isLoginRoute =
    pathWithoutLocale === "/login" || pathWithoutLocale.startsWith("/login/");
  const isRegisterRoute =
    pathWithoutLocale === "/register" ||
    pathWithoutLocale.startsWith("/register/");

  // SEO-friendly /market/* aliases → /marketplace with filters
  if (pathWithoutLocale === "/market" || pathWithoutLocale.startsWith("/market/")) {
    const segments = pathWithoutLocale.split("/").filter(Boolean);
    const target = new URL(`/${locale}/marketplace`, request.url);
    if (segments[1]) target.searchParams.set("make", decodeURIComponent(segments[1]));
    if (segments[2]) target.searchParams.set("model", decodeURIComponent(segments[2]));
    if (segments[3]) target.searchParams.set("engine", decodeURIComponent(segments[3]));
    return NextResponse.redirect(target);
  }

  if (isAdminPanelRoute && !hasAdminSession) {
    return NextResponse.redirect(new URL(`/${locale}/admin/login`, request.url));
  }

  // Do NOT bounce /admin/login → /admin based on cookie alone.
  // A stale/revoked cookie would redirect-loop with AdminPanelShell
  // (cookie present → panel → null session → login → cookie present → …).

  if ((isAppRoute || isWorkshopRoute) && !hasSession) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("next", pathWithoutLocale);
    return NextResponse.redirect(loginUrl);
  }

  // Register still redirects signed-in users into the app.
  if (isRegisterRoute && hasSession) {
    return NextResponse.redirect(new URL(`/${locale}/app`, request.url));
  }

  const response = intlMiddleware(request);

  // Visiting /login while a session cookie exists: drop the cookie so the
  // credentials form cannot silently resume an open account. (DB revoke is
  // handled by /api/auth/prepare-login used by the Sign in CTA.)
  if (isLoginRoute && hasSession) {
    response.cookies.set(SESSION_COOKIE, "", {
      httpOnly: true,
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  matcher: ["/", "/(sr|en|de)/:path*", "/((?!api|_next|_vercel|.*\\..*).*)"],
};
