import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { Pricing } from "@/components/landing/Pricing";
import { FaqSection } from "@/components/landing/FaqSection";
import { SocialProof } from "@/components/landing/SocialProof";
import { AppDownloadSection } from "@/components/landing/AppDownload";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { routing, type AppLocale } from "@/i18n/routing";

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
      locale: locale === "sr" ? "sr_RS" : "en_US",
      alternateLocale: locale === "sr" ? ["en_US"] : ["sr_RS"],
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
    ],
  };
}

function JsonLd({ locale }: { locale: AppLocale }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "CarCare Digital",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: locale === "sr" ? "sr" : "en",
    description:
      locale === "sr"
        ? "Digitalni pasoš vozila sa servisnom istorijom, troškovima i AI asistentom."
        : "Digital vehicle passport with service history, cost tracking, and AI assistance.",
    offers: [
      {
        "@type": "Offer",
        name: "Free",
        price: "0",
        priceCurrency: "EUR",
      },
      {
        "@type": "Offer",
        name: "Premium",
        price: "9",
        priceCurrency: "EUR",
      },
      {
        "@type": "Offer",
        name: "Pro",
        price: "19",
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
    <>
      <JsonLd locale={locale as AppLocale} />
      <SiteHeader />
      <main>
        <Hero />
        <Features />
        <SocialProof />
        <Pricing />
        <FaqSection />
        <AppDownloadSection />
      </main>
      <SiteFooter />
    </>
  );
}
