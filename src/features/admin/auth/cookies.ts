export const ADMIN_SESSION_COOKIE = "cc_admin_session";
export const ADMIN_IMPERSONATE_COOKIE = "cc_admin_impersonate";
export const ADMIN_SESSION_DAYS = 7;
export const ADMIN_PENDING_2FA_COOKIE = "cc_admin_2fa";

export function adminSessionCookieOptions(maxAgeSeconds: number) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
