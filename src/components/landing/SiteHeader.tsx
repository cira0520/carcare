import { getLocale, getTranslations } from "next-intl/server";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Link } from "@/i18n/navigation";
import { getTheme } from "@/lib/theme/get-theme";

type SiteHeaderProps = {
  /** overlay = landing hero; solid = inner marketing pages */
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
          : "absolute inset-x-0 top-0 z-30"
      }
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-8">
        <BrandLogo
          variant="header"
          tone={solid ? (theme === "dark" ? "onDark" : "onLight") : "onDark"}
        />

        <nav
          className={`hidden items-center gap-7 text-sm font-medium md:flex ${
            solid ? "text-muted" : "text-hero-ink/85"
          }`}
          aria-label="Primary"
        >
          {(
            [
              ["#features", "features"],
              ["#for-workshops", "forWorkshops"],
              ["#pricing", "pricing"],
              ["#get-app", "getApp"],
            ] as const
          ).map(([hash, key]) => (
            <a
              key={hash}
              href={solid ? home(hash) : hash}
              className={`relative transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all hover:after:w-full ${
                solid
                  ? "hover:text-foreground"
                  : "hover:text-white hover:after:bg-accent"
              }`}
            >
              {t(key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle
            theme={theme}
            tone={solid ? "default" : "onDark"}
            compact
          />
          <LanguageSwitcher />
          <Link
            href="/login"
            className={`hidden text-sm font-medium transition-opacity hover:opacity-100 sm:inline ${
              solid ? "text-foreground" : "text-hero-ink/90"
            }`}
          >
            {t("signIn")}
          </Link>
          <Link
            href="/register"
            className={`hidden rounded-lg px-3.5 py-2 text-sm font-semibold transition-all sm:inline-flex ${
              solid
                ? "bg-accent text-white shadow-[0_10px_24px_-14px_color-mix(in_oklab,var(--accent)_80%,black)] hover:bg-accent-strong"
                : "bg-hero-ink text-steel hover:bg-white"
            }`}
          >
            {t("getStarted")}
          </Link>
        </div>
      </div>
    </header>
  );
}
