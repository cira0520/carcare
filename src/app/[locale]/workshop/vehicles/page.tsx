import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listVehicles } from "@/features/workshop/service/vehicles";
import { listCustomers } from "@/features/workshop/service/customers";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { createVehicleAction } from "@/features/workshop/actions";
import { roleHasPermission } from "@/features/workshop/rbac";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ customerId?: string }>;
};

export default async function VehiclesPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const [vehicles, customers] = await Promise.all([
    listVehicles(access.workshop.id),
    listCustomers(access.workshop.id),
  ]);
  const canWrite = roleHasPermission(access.role, "vehicles.write");

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("vehicles.title")}
      </h1>
      <p className="mt-2 text-muted">{t("vehicles.subtitle")}</p>

      {canWrite && customers.length > 0 ? (
        <WorkshopForm
          action={createVehicleAction}
          className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <select
            name="customerId"
            required
            defaultValue={sp.customerId || ""}
            className="sm:col-span-3 rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">{t("vehicles.selectCustomer")}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName}
              </option>
            ))}
          </select>
          <input
            name="make"
            required
            placeholder={t("vehicles.make")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="model"
            required
            placeholder={t("vehicles.model")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="year"
            type="number"
            required
            defaultValue={new Date().getFullYear()}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="plate"
            placeholder={t("vehicles.plate")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="vin"
            placeholder={t("vehicles.vin")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="currentKm"
            type="number"
            defaultValue={0}
            placeholder={t("vehicles.km")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="sm:col-span-3 w-fit rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("vehicles.add")}
          </button>
        </WorkshopForm>
      ) : null}

      <ul className="mt-10 divide-y divide-border">
        {vehicles.length === 0 ? (
          <li className="py-4 text-sm text-muted">{t("vehicles.empty")}</li>
        ) : (
          vehicles.map((v) => (
            <li key={v.id} className="flex items-center justify-between py-3">
              <div>
                <Link
                  href={`/workshop/vehicles/${v.id}`}
                  className="font-medium text-foreground hover:text-accent"
                >
                  {v.make} {v.model} ({v.year})
                </Link>
                <p className="text-sm text-muted">
                  {[v.plate, v.vin].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span className="text-xs text-muted">{v.currentKm} km</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
