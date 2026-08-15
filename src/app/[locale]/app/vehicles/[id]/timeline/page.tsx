import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Clock3 } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { ServiceTimeline } from "@/features/service-book/ServiceTimeline";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function VehicleTimelinePage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  const t = await getTranslations("timelinePage");
  const services = await listServicesForVehicle(user.id, id);

  return (
    <div className="space-y-8">
      <Link
        href={`/app/vehicles/${id}`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {vehicle.make} {vehicle.model}
      </Link>

      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <Link
            href={`/app/vehicles/${id}/services/new`}
            className="btn-primary"
          >
            {t("addService")}
          </Link>
        }
      />

      {services.length === 0 ? (
        <EmptyState
          icon={Clock3}
          title={t("emptyTitle")}
          description={t("emptyHint")}
          action={{
            href: `/app/vehicles/${id}/services/new`,
            label: t("addService"),
          }}
        />
      ) : (
        <ServiceTimeline
          vehicleId={id}
          locale={locale}
          services={services}
        />
      )}
    </div>
  );
}
