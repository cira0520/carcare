import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { getServiceForUser } from "@/features/service-book/service";
import { ServiceForm } from "@/features/service-book/ServiceForm";

type PageProps = {
  params: Promise<{ locale: string; id: string; serviceId: string }>;
};

export default async function EditServicePage({ params }: PageProps) {
  const { locale, id, serviceId } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  const service = await getServiceForUser(user.id, serviceId);
  if (!service || service.vehicleId !== vehicle.id) notFound();

  const t = await getTranslations("services");

  return (
    <div>
      <Link
        href={`/app/vehicles/${vehicle.id}/services/${service.id}`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {t("backToDetails")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("editTitle")}
      </h1>
      <div className="mt-8">
        <ServiceForm mode="edit" vehicleId={vehicle.id} service={service} />
      </div>
    </div>
  );
}
