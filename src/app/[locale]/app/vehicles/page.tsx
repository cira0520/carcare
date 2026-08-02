import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <p className="mt-2 text-muted">{t("subtitle")}</p>
        </div>
        <Link
          href="/app/vehicles/new"
          className="rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          {t("add")}
        </Link>
      </div>

      {vehicles.length === 0 ? (
        <div className="mt-12 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
          <p className="text-foreground">{t("emptyTitle")}</p>
          <p className="mt-2 text-sm text-muted">{t("emptyHint")}</p>
          <Link
            href="/app/vehicles/new"
            className="mt-6 inline-flex rounded bg-steel px-4 py-2.5 text-sm font-semibold text-hero-ink hover:brightness-125"
          >
            {t("addFirst")}
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <li key={vehicle.id}>
              <Link
                href={`/app/vehicles/${vehicle.id}`}
                className="block overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-accent/50"
              >
                <div className="aspect-[16/10] bg-background">
                  {vehicle.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={vehicle.photoUrl}
                      alt=""
                      className="h-full w-full object-cover"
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
                    {vehicle.year} · {vehicle.currentKm.toLocaleString(locale)} km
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
