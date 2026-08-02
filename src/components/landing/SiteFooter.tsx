import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/80 bg-steel text-hero-ink">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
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
              <a href="#features" className="hover:text-white">
                {t("features")}
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:text-white">
                {t("pricing")}
              </a>
            </li>
            <li>
              <a href="#get-app" className="hover:text-white">
                {t("getApp")}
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
              <Link href="/" className="hover:text-white">
                {t("about")}
              </Link>
            </li>
            <li>
              <Link href="/" className="hover:text-white">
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
              <Link href="/" className="hover:text-white">
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link href="/" className="hover:text-white">
                {t("terms")}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-hero-ink/55 md:px-8">
          © {year} CarCare Digital. {t("rights")}
        </p>
      </div>
    </footer>
  );
}
