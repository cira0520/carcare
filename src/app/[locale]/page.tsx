import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LandingDeepDive } from "@/components/landing/LandingDeepDive";
import { PartnersMarquee } from "@/components/landing/PartnersMarquee";
import { PartnersVinSlot } from "@/components/landing/PartnersVinSlot";
import { ProductDemo } from "@/components/landing/ProductDemo";
import { SmartInsights } from "@/components/landing/SmartInsights";
import { WhyItMatters } from "@/components/landing/WhyItMatters";
import { ForWorkshops } from "@/components/landing/ForWorkshops";
import { Pricing } from "@/components/landing/Pricing";
import { FaqSection } from "@/components/landing/FaqSection";
import { SocialProof } from "@/components/landing/SocialProof";
import { AppDownloadSection } from "@/components/landing/AppDownload";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { AudienceFit } from "@/components/landing/AudienceFit";
import { ResaleEstimator } from "@/components/landing/ResaleEstimator";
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
      "car maintenance",
      "AI car assistant",
      "vehicle history",
      "CarCare Digital",
      "digitalna servisna knjižica",
      "pasoš vozila",
      "digitale Serviceakte",
      "Fahrzeugpass",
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
        ? "Digitalni pasoš vozila — pratite servise, račune i troškove, i povećajte vrednost auta pri prodaji."
        : locale === "de"
          ? "Der digitale Fahrzeugpass — Services, Rechnungen und Kosten im Blick, höherer Wiederverkaufswert."
          : "Your vehicle's digital passport — track services, store invoices, monitor costs, and raise resale value.",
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
  const tr = await getTranslations("resaleEstimator");

  return (
    <div className="landing-v2">
      <JsonLd locale={locale as AppLocale} />
      <SiteHeader />
      <main>
        <Hero />
        <PartnersMarquee />
        <AudienceFit />
        <LandingDeepDive />
        <PartnersVinSlot />
        <WhyItMatters />
        <Features />
        <SmartInsights />
        <HowItWorks />
        <ProductDemo />
        <ResaleEstimator
          eyebrow={tr("eyebrow")}
          title={tr("title")}
          subtitle={tr("subtitle")}
          inputLabel={tr("inputLabel")}
          withoutLabel={tr("withoutLabel")}
          withLabel={tr("withLabel")}
          diffLabel={tr("diffLabel")}
          disclaimer={tr("disclaimer")}
          cta={tr("cta")}
        />
        <ForWorkshops />
        <SocialProof />
        <Pricing />
        <FaqSection />
        <AppDownloadSection />
      </main>
      <SiteFooter />
    </div>
  );
}
