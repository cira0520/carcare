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
  const home = (hash: string) => `/${locale}${hash}`;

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
          tone={solid ? (theme === "dark" ? "onDark" : "onLight") : "onDark"}
        />

        <nav
          className={`hidden min-w-0 flex-1 items-center justify-center gap-3 whitespace-nowrap text-sm font-medium lg:flex lg:gap-4 xl:gap-5 ${
            solid ? "text-muted" : "text-white/70"
          }`}
          aria-label="Primary"
        >
          {(
            [
              ["#features", "features"],
              ["#pricing", "pricing"],
              ["#for-workshops", "forWorkshops"],
              ["#get-app", "getApp"],
              ["/about", "about"],
            ] as const
          ).map(([href, key]) =>
            href.startsWith("#") ? (
              <a
                key={href}
                href={solid ? home(href) : href}
                className={
                  solid
                    ? "shrink-0 transition-colors hover:text-foreground"
                    : "shrink-0 transition-colors hover:text-white"
                }
              >
                {t(key)}
              </a>
            ) : (
              <Link
                key={href}
                href={href}
                className={
                  solid
                    ? "shrink-0 transition-colors hover:text-foreground"
                    : "shrink-0 transition-colors hover:text-white"
                }
              >
                {t(key)}
              </Link>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap sm:gap-2">
          <ThemeToggle
            theme={theme}
            tone={solid ? "default" : "onDark"}
            compact
          />
          <LanguageSwitcher tone={solid ? "default" : "onDark"} />
          <Link
            href="/sample"
            className={`hidden text-sm font-medium xl:inline ${
              solid ? "text-muted hover:text-foreground" : "text-white/70 hover:text-white"
            }`}
          >
            {t("sample")}
          </Link>
          <Link
            href="/demo"
            className={`hidden text-sm font-medium xl:inline ${
              solid ? "text-muted hover:text-foreground" : "text-white/70 hover:text-white"
            }`}
          >
            {t("demo")}
          </Link>
          <Link
            href="/login"
            className={`hidden text-sm font-medium sm:inline ${
              solid ? "text-foreground" : "text-white/85 hover:text-white"
            }`}
          >
            {t("signIn")}
          </Link>
          <Link
            href="/register"
            className="btn-primary hidden !whitespace-nowrap !px-3 !py-1.5 sm:inline-flex"
          >
            {t("getStarted")}
          </Link>
        </div>
      </div>
    </header>
  );
}
