import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { SessionUser } from "@/lib/auth/session";

export async function MarketplaceHeader({
  sessionUser,
}: {
  sessionUser: SessionUser | null;
}) {
  const t = await getTranslations("marketplace");

  return (
    <header className="marketplace-topbar">
      <div className="marketplace-topbar-inner">
        <Link href="/" className="marketplace-brand">
          CarCare<span>Auto</span>
        </Link>
        <p className="marketplace-tagline hidden sm:block">{t("headerTagline")}</p>
        <div className="marketplace-topbar-actions">
          <Link
            href={sessionUser ? "/app/marketplace" : "/login?next=/app/marketplace"}
            className="marketplace-btn marketplace-btn-ghost"
          >
            {t("sellCta")}
          </Link>
          {sessionUser ? (
            <Link href="/app" className="marketplace-btn marketplace-btn-primary">
              {t("backToApp")}
            </Link>
          ) : (
            <Link
              href="/login?next=/marketplace"
              className="marketplace-btn marketplace-btn-primary"
            >
              {t("signIn")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
