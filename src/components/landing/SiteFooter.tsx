import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";

export async function SiteFooter() {
  const [t, locale] = await Promise.all([
    getTranslations("footer"),
    getLocale(),
  ]);
  const year = new Date().getFullYear();
  const home = (hash: string) => `/${locale}${hash}`;

  return (
    <footer className="relative overflow-hidden border-t border-border/80 bg-steel text-hero-ink">
      <div className="pointer-events-none absolute inset-0 mesh-bg-dark opacity-80" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <BrandLogo variant="footer" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-hero-ink/70">
            {t("tagline")}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-hero-ink/55 uppercase">
            {t("product")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-hero-ink/85">
            <li>
              <a href={home("#how-it-works")} className="hover:text-white">
                {t("howItWorks")}
              </a>
            </li>
            <li>
              <a href={home("#features")} className="hover:text-white">
                {t("features")}
              </a>
            </li>
            <li>
              <a href={home("#for-workshops")} className="hover:text-white">
                {t("forWorkshops")}
              </a>
            </li>
            <li>
              <a href={home("#pricing")} className="hover:text-white">
                {t("pricing")}
              </a>
            </li>
            <li>
              <a href={home("#get-app")} className="hover:text-white">
                {t("getApp")}
              </a>
            </li>
            <li>
              <a href={home("#faq")} className="hover:text-white">
                {t("faq")}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-hero-ink/55 uppercase">
            {t("company")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-hero-ink/85">
            <li>
              <Link href="/about" className="hover:text-white">
                {t("about")}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                {t("contact")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-hero-ink/55 uppercase">
            {t("legal")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-hero-ink/85">
            <li>
              <Link href="/privacy" className="hover:text-white">
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link href="/refund" className="hover:text-white">
                {t("refund")}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-hero-ink/55 md:px-8">
          © {year} CarCare Digital. {t("rights")}
        </p>
      </div>
    </footer>
  );
}
