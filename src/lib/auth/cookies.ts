export const SESSION_COOKIE = "cc_session";

/** Absolute max session lifetime (days). Idle timeout is shorter. */
export const SESSION_DAYS = 7;

/**
 * Logout after this many minutes without activity (server + client).
 * Security: shared/public devices should not keep the garage open indefinitely.
 */
export const SESSION_IDLE_MINUTES = 30;

export const SESSION_IDLE_MS = SESSION_IDLE_MINUTES * 60 * 1000;

export function sessionCookieOptions(maxAgeSeconds: number) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
