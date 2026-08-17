import { getLocale, getTranslations } from "next-intl/server";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileSiteMenu } from "./MobileSiteMenu";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { logoHomeForSession } from "@/lib/auth/logo-home";

type SiteHeaderProps = {
  variant?: "overlay" | "solid";
};

export async function SiteHeader({ variant = "overlay" }: SiteHeaderProps) {
  const [t, locale, user] = await Promise.all([
    getTranslations("nav"),
    getLocale(),
    getSessionUser(),
  ]);
  const logoHref = logoHomeForSession(Boolean(user));

  const solid = variant === "solid";
  const home = (hash: string) => `/${locale}${hash}`;

  const navItems = [
    ["#features", "garage"],
    ["#passport", "passport"],
    ["/marketplace", "market"],
    ["#smart-insights", "ai"],
    ["#for-workshops", "forWorkshops"],
    ["#pricing", "pricing"],
  ] as const;

  const mobileNavItems = navItems.map(([href, key]) => ({
    href: href.startsWith("#") ? home(href) : href,
    label: t(key),
    external: href.startsWith("#"),
  }));

  return (
    <header
      className={
        solid
          ? "sticky top-0 z-30 border-b border-border/70 glass"
          : "absolute inset-x-0 top-0 z-30 glass-nav"
      }
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-4 sm:px-6 md:py-3.5 lg:px-8">
        <div className="min-w-0 justify-self-start">
          <BrandLogo
            variant="header"
            tone="onDark"
            href={logoHref}
            className="max-w-[10rem] sm:max-w-[11.5rem] lg:max-w-none"
          />
        </div>

        <nav
          className="hidden min-w-0 justify-self-center xl:flex"
          aria-label="Primary"
        >
          <div className="header-nav-cluster">
            {navItems.map(([href, key]) =>
              href.startsWith("#") ? (
                <a
                  key={href}
                  href={solid ? home(href) : href}
                  className="header-nav-link"
                >
                  {t(key)}
                </a>
              ) : (
                <Link key={href} href={href} className="header-nav-link">
                  {t(key)}
                </Link>
              ),
            )}
          </div>
        </nav>

        <div className="flex shrink-0 items-center justify-self-end gap-1.5 sm:gap-2">
          <MobileSiteMenu
            items={mobileNavItems}
            signInLabel={t("signIn")}
            getStartedLabel={t("getStarted")}
            demoLabel={t("demo")}
          />
          <div className="header-tools">
            <LanguageSwitcher tone="onDark" />
          </div>

          <Link
            href="/sample"
            className="header-ghost-link hidden 2xl:inline-flex"
          >
            {t("sample")}
          </Link>
          <Link
            href="/demo"
            className="header-ghost-link hidden 2xl:inline-flex"
          >
            {t("demo")}
          </Link>
          <Link href="/login" className="header-sign-in hidden md:inline-flex">
            {t("signIn")}
          </Link>
          <Link href="/register" className="header-cta hidden md:inline-flex">
            {t("getStarted")}
          </Link>
        </div>
      </div>
    </header>
  );
}
