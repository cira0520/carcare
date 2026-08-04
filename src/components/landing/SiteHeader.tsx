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
  const overlayOnDark = !solid && theme === "dark";
  const chromeOnDark = overlayOnDark;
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
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 md:gap-4 md:px-8 md:py-3.5">
        <BrandLogo
          variant="header"
          tone={chromeOnDark ? "onDark" : "onLight"}
        />

        <nav
          className="header-nav-cluster hidden min-w-0 flex-1 justify-center lg:flex"
          aria-label="Primary"
        >
          {navItems.map(([href, key]) =>
            href.startsWith("#") ? (
              <a
                key={href}
                href={solid ? home(href) : href}
                className="header-nav-link shrink-0"
              >
                {t(key)}
              </a>
            ) : (
              <Link
                key={href}
                href={href}
                className="header-nav-link shrink-0"
              >
                {t(key)}
              </Link>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5">
          <div className="header-tools">
            <ThemeToggle
              theme={theme}
              tone={chromeOnDark ? "onDark" : "default"}
              compact
            />
            <LanguageSwitcher tone={chromeOnDark ? "onDark" : "default"} />
          </div>

          <Link href="/sample" className="header-ghost-link hidden xl:inline-flex">
            {t("sample")}
          </Link>
          <Link href="/demo" className="header-ghost-link hidden xl:inline-flex">
            {t("demo")}
          </Link>
          <Link href="/login" className="header-sign-in hidden sm:inline-flex">
            {t("signIn")}
          </Link>
          <Link href="/register" className="header-cta hidden sm:inline-flex">
            {t("getStarted")}
          </Link>
        </div>
      </div>
    </header>
  );
}
