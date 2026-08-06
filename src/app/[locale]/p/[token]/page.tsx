import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getPublicPassport } from "@/features/passport/service";
import { PublicPassportView } from "@/features/passport/PublicPassportView";
import {
  getDemoPublicPassport,
  isDemoPassportToken,
} from "@/features/passport/demoPassport";

type PageProps = {
  params: Promise<{ locale: string; token: string }>;
};

async function resolvePassport(token: string) {
  if (isDemoPassportToken(token)) {
    return getDemoPublicPassport(token);
  }
  return getPublicPassport(token);
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { token } = await params;
  const passport = await resolvePassport(token);
  if (!passport) {
    return { title: "Vehicle Passport", robots: { index: false, follow: false } };
  }
  const title = `${passport.vehicle.make} ${passport.vehicle.model} — Vehicle Passport`;
  return {
    title,
    description: `Digital vehicle passport for ${passport.vehicle.make} ${passport.vehicle.model} (${passport.vehicle.year}).`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicPassportPage({ params }: PageProps) {
  const { locale, token } = await params;
  setRequestLocale(locale);

  const passport = await resolvePassport(token);
  if (!passport) notFound();

  return (
    <PublicPassportView
      passport={passport}
      locale={locale}
      isDemo={isDemoPassportToken(token)}
    />
  );
}
