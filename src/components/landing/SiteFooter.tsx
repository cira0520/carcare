import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import { PartnersFooterStrip } from "./PartnersFooterStrip";
import {
  LemonSqueezyBadge,
  NowPaymentsBadge,
} from "./PaymentGateways";

export async function SiteFooter() {
  const [t, locale] = await Promise.all([
    getTranslations("footer"),
    getLocale(),
  ]);
  const year = new Date().getFullYear();
  const home = (hash: string) => `/${locale}${hash}`;
  const linkClass =
    "transition-colors hover:text-accent dark:hover:text-white";

  return (
    <footer className="landing-footer relative overflow-hidden border-t">
      <div
        className="pointer-events-none absolute inset-0 mesh-bg-dark landing-mesh opacity-80"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <BrandLogo variant="footer" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted dark:text-hero-ink/70">
            {t("tagline")}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase dark:text-hero-ink/55">
            {t("product")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-foreground/85 dark:text-hero-ink/85">
            <li>
              <a href={home("#how-it-works")} className={linkClass}>
                {t("howItWorks")}
              </a>
            </li>
            <li>
              <a href={home("#features")} className={linkClass}>
                {t("features")}
              </a>
            </li>
            <li>
              <a href={home("#for-workshops")} className={linkClass}>
                {t("forWorkshops")}
              </a>
            </li>
            <li>
              <a href={home("#pricing")} className={linkClass}>
                {t("pricing")}
              </a>
            </li>
            <li>
              <a href={home("#get-app")} className={linkClass}>
                {t("getApp")}
              </a>
            </li>
            <li>
              <Link href="/marketplace" className={linkClass}>
                {t("marketplace")}
              </Link>
            </li>
            <li>
              <a href={home("#faq")} className={linkClass}>
                {t("faq")}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase dark:text-hero-ink/55">
            {t("company")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-foreground/85 dark:text-hero-ink/85">
            <li>
              <Link href="/about" className={linkClass}>
                {t("about")}
              </Link>
            </li>
            <li>
              <Link href="/contact" className={linkClass}>
                {t("contact")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase dark:text-hero-ink/55">
            {t("legal")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-foreground/85 dark:text-hero-ink/85">
            <li>
              <Link href="/privacy" className={linkClass}>
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className={linkClass}>
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link href="/refund" className={linkClass}>
                {t("refund")}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <PartnersFooterStrip />

      <div className="relative border-t border-border dark:border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-8">
          <p className="text-xs text-muted dark:text-hero-ink/55">
            © {year} CarCare Digital. {t("rights")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <LemonSqueezyBadge tone="dark" />
            <NowPaymentsBadge tone="dark" />
          </div>
        </div>
      </div>
    </footer>
  );
}
