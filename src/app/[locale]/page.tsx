import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { SmartInsights } from "@/components/landing/SmartInsights";
import { ForWorkshops } from "@/components/landing/ForWorkshops";
import { Pricing } from "@/components/landing/Pricing";
import { FaqSection } from "@/components/landing/FaqSection";
import { AppDownloadSection } from "@/components/landing/AppDownload";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { ClosingCta } from "@/components/landing/ClosingCta";
import { ProductLifecycleFlow } from "@/components/landing/ProductLifecycleFlow";
import { LandingMarketSection } from "@/components/landing/LandingMarketSection";
import { PassportPlatformSection } from "@/components/landing/PassportPlatformSection";
import { TrustScoreSection } from "@/components/landing/TrustScoreSection";
import { PrePurchaseReportSection } from "@/components/landing/PrePurchaseReportSection";
import { SellFromGarageSection } from "@/components/landing/SellFromGarageSection";
import { PartnersMarquee } from "@/components/landing/PartnersMarquee";
import { PartnersVinSlot } from "@/components/landing/PartnersVinSlot";
import { routing, type AppLocale } from "@/i18n/routing";
import { alternateOgLocales, toOgLocale } from "@/lib/i18n/locale";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";
import { DEFAULT_PLAN_PRICES } from "@/features/billing/public-prices-types";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const languages = Object.fromEntries(
    routing.locales.map((code) => [code, `/${code}`]),
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...languages,
        "x-default": "/en",
      },
    },
    openGraph: {
      type: "website",
      locale: toOgLocale(locale),
      alternateLocale: alternateOgLocales(locale),
      url: `/${locale}`,
      siteName: "CarCare Digital",
      title: t("title"),
      description: t("description"),
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
    keywords: [
      "digital service book",
      "vehicle passport",
      "car marketplace",
      "vehicle trust score",
      "AI car assistant",
      "vehicle history",
      "CarCare Digital",
    ],
  };
}

async function JsonLd({ locale }: { locale: AppLocale }) {
  const catalog = await resolvePublicPriceCatalog();
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "CarCare Digital",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: locale,
    description:
      locale === "sr"
        ? "Digitalna istorija vozila, marketplace i AI — pasoš, servisna knjižica i CarCare Market."
        : locale === "de"
          ? "Digitale Fahrzeughistorie, Marktplatz und KI — Fahrzeugpass und CarCare Market."
          : "Digital vehicle history, marketplace and AI — passport, service book and CarCare Market.",
    offers: [
      {
        "@type": "Offer",
        name: "Free",
        price: String(catalog.b2c.free.monthlyEur ?? 0),
        priceCurrency: "EUR",
      },
      {
        "@type": "Offer",
        name: "Plus",
        price: String(catalog.b2c.premium.monthlyEur ?? DEFAULT_PLAN_PRICES.premium),
        priceCurrency: "EUR",
      },
      {
        "@type": "Offer",
        name: "Pro",
        price: String(catalog.b2c.pro.monthlyEur ?? DEFAULT_PLAN_PRICES.pro),
        priceCurrency: "EUR",
      },
      {
        "@type": "Offer",
        name: "Business",
        price: String(
          catalog.b2b.starter.monthlyEur ?? DEFAULT_PLAN_PRICES.business,
        ),
        priceCurrency: "EUR",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default async function LandingPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="landing-v2">
      <JsonLd locale={locale as AppLocale} />
      <SiteHeader />
      <main>
        <Hero />
        <PartnersMarquee />
        <ProductLifecycleFlow />
        <LandingMarketSection locale={locale} />
        <PassportPlatformSection />
        <SellFromGarageSection />
        <TrustScoreSection />
        <PartnersVinSlot />
        <Features />
        <SmartInsights />
        <ForWorkshops />
        <Pricing />
        <PrePurchaseReportSection />
        <FaqSection />
        <AppDownloadSection />
        <ClosingCta />
      </main>
      <SiteFooter />
    </div>
  );
}
