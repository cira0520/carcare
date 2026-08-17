/**
 * Context-aware logo home — standard SaaS pattern:
 * logged-in users return to their primary dashboard, not marketing `/`.
 */
export type LogoHomeContext = "marketing" | "app" | "workshop" | "admin";

const LOGO_HOME: Record<LogoHomeContext, string> = {
  marketing: "/",
  app: "/app",
  workshop: "/workshop",
  admin: "/admin",
};

export function logoHomeHref(
  context: LogoHomeContext = "marketing",
): string {
  return LOGO_HOME[context];
}

/** Marketing header: send signed-in drivers to `/app`. */
export function logoHomeForSession(isLoggedIn: boolean): string {
  return isLoggedIn ? LOGO_HOME.app : LOGO_HOME.marketing;
}
