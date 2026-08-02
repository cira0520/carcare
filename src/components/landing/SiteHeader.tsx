import { getTranslations } from "next-intl/server";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Link } from "@/i18n/navigation";
import { getTheme } from "@/lib/theme/get-theme";

export async function SiteHeader() {
  const [t, theme] = await Promise.all([
    getTranslations("nav"),
    getTheme(),
  ]);

  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-8">
        <BrandLogo variant="header" />

        <nav
          className="hidden items-center gap-8 text-sm font-medium text-hero-ink/85 md:flex"
          aria-label="Primary"
        >
          <a
            href="#features"
            className="opacity-90 transition-opacity hover:opacity-100"
          >
            {t("features")}
          </a>
          <a
            href="#pricing"
            className="opacity-90 transition-opacity hover:opacity-100"
          >
            {t("pricing")}
          </a>
          <a
            href="#get-app"
            className="opacity-90 transition-opacity hover:opacity-100"
          >
            {t("getApp")}
          </a>
          <Link
            href="/workshop/onboarding"
            className="opacity-90 transition-opacity hover:opacity-100"
          >
            {t("forWorkshops")}
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle theme={theme} tone="onDark" compact />
          <LanguageSwitcher />
          <Link
            href="/login"
            className="hidden text-sm font-medium text-hero-ink/90 transition-opacity hover:opacity-100 sm:inline"
          >
            {t("signIn")}
          </Link>
          <Link
            href="/register"
            className="hidden rounded bg-hero-ink px-3.5 py-2 text-sm font-semibold text-steel transition-colors hover:bg-white sm:inline-flex"
          >
            {t("getStarted")}
          </Link>
        </div>
      </div>
    </header>
  );
}
