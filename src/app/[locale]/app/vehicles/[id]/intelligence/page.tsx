import { setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehiclePassportHub } from "@/features/passport/hub";
import { PassportHubView } from "@/features/passport/PassportHubView";
import { getDisplayCurrency } from "@/features/expenses/get-currency";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function VehicleIntelligencePage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const currency = await getDisplayCurrency();
  const hub = await getVehiclePassportHub(user.id, id, {
    locale,
    currency,
  });
  if (!hub) notFound();

  return (
    <div>
      <Link
        href={`/app/vehicles/${id}`}
        className="text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        ← {hub.vehicle.make} {hub.vehicle.model}
      </Link>
      <div className="mt-4">
        <PassportHubView hub={hub} locale={locale} />
      </div>
    </div>
  );
}
