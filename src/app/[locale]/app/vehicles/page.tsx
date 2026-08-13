import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { PageHeader } from "@/components/ui/PageHeader";
import { Surface } from "@/components/ui/Surface";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function VehiclesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const t = await getTranslations("vehicles");
  const vehicles = await listVehiclesForUser(user.id);

  return (
    <div>
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <Link href="/app/vehicles/new" className="btn-primary">
            {t("add")}
          </Link>
        }
      />

      {vehicles.length === 0 ? (
        <Surface tone="muted" className="border-dashed text-center" padding="lg">
          <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
            {t("emptyTitle")}
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            {t("emptyHint")}
          </p>
          <p className="mt-2 text-sm font-medium text-accent">{t("emptyTime")}</p>
          <Link href="/app/vehicles/new" className="btn-primary mt-6">
            {t("addFirst")}
          </Link>
        </Surface>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <li key={vehicle.id}>
              <Link
                href={`/app/vehicles/${vehicle.id}`}
                className="hover-glow group dash-card block overflow-hidden rounded-xl"
              >
                <div className="aspect-[16/10] bg-background">
                  {vehicle.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={vehicle.photoUrl}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-muted">
                      {t("noPhoto")}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
                    {vehicle.make} {vehicle.model}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {vehicle.year} ·{" "}
                    {vehicle.currentKm.toLocaleString(locale)} km
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
