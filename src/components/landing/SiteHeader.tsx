import { getLocale, getTranslations } from "next-intl/server";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Link } from "@/i18n/navigation";
import { getTheme } from "@/lib/theme/get-theme";

type SiteHeaderProps = {
  variant?: "overlay" | "solid";
};

export async function SiteHeader({ variant = "overlay" }: SiteHeaderProps) {
  const [t, theme, locale] = await Promise.all([
    getTranslations("nav"),
    getTheme(),
    getLocale(),
  ]);

  const solid = variant === "solid";
  const chromeOnDark = !solid && theme === "dark";
  const home = (hash: string) => `/${locale}${hash}`;

  const navItems = [
    ["#features", "features"],
    ["#pricing", "pricing"],
    ["#for-workshops", "forWorkshops"],
    ["#get-app", "getApp"],
    ["/about", "about"],
  ] as const;

  return (
    <header
      className={
        solid
          ? "sticky top-0 z-30 border-b border-border/70 glass"
          : "absolute inset-x-0 top-0 z-30 glass-nav"
      }
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 md:py-3.5 lg:px-8">
        <div className="min-w-0 shrink-0 justify-self-start">
          <BrandLogo
            variant="header"
            tone={chromeOnDark ? "onDark" : "onLight"}
            className="max-w-[11.5rem] sm:max-w-none"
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
          <div className="header-tools">
            <ThemeToggle
              theme={theme}
              tone={chromeOnDark ? "onDark" : "default"}
              compact
            />
            <LanguageSwitcher tone={chromeOnDark ? "onDark" : "default"} />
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
