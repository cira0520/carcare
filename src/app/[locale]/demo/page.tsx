import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DemoExperience } from "@/components/demo/DemoExperience";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "demo" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    robots: { index: false, follow: true },
  };
}

export default async function DemoPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const catalog = await resolvePublicPriceCatalog();

  return (
    <div className="dark">
      <DemoExperience
        priceOverrides={{
          free: catalog.b2c.free.monthlyEur,
          premium: catalog.b2c.premium.monthlyEur,
          pro: catalog.b2c.pro.monthlyEur,
          business: catalog.b2b.business.monthlyEur,
        }}
      />
    </div>
  );
}
