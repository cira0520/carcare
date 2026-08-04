import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect, notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { getVehicle } from "@/features/workshop/service/vehicles";
import { getCustomer } from "@/features/workshop/service/customers";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { updateVehicleAction } from "@/features/workshop/actions";
import { roleHasPermission } from "@/features/workshop/rbac";
import { VehicleLinkRequestPanel } from "@/features/workshop/VehicleLinkRequestPanel";
import { getWorkshopLinkState } from "@/features/workshop/service/vehicle-links";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function VehicleDetailPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const vehicle = await getVehicle(access.workshop.id, id);
  if (!vehicle) notFound();
  const customer = await getCustomer(access.workshop.id, vehicle.customerId);
  const t = await getTranslations("workshop");
  const canWrite = roleHasPermission(access.role, "vehicles.write");
  const linkState = await getWorkshopLinkState(access.workshop.id, vehicle.id);

  return (
    <div>
      <Link
        href="/workshop/vehicles"
        className="text-sm text-muted hover:text-foreground"
      >
        ← {t("vehicles.title")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {vehicle.make} {vehicle.model} ({vehicle.year})
      </h1>
      {customer ? (
        <p className="mt-1 text-sm text-muted">
          <Link
            href={`/workshop/customers/${customer.id}`}
            className="hover:text-accent"
          >
            {customer.firstName} {customer.lastName}
          </Link>
        </p>
      ) : null}

      {canWrite ? (
        <WorkshopForm
          action={updateVehicleAction}
          className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <input type="hidden" name="vehicleId" value={vehicle.id} />
          <input
            name="make"
            required
            defaultValue={vehicle.make}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="model"
            required
            defaultValue={vehicle.model}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="year"
            type="number"
            required
            defaultValue={vehicle.year}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="engine"
            defaultValue={vehicle.engine || ""}
            placeholder={t("vehicles.engine")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="plate"
            defaultValue={vehicle.plate || ""}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="vin"
            defaultValue={vehicle.vin || ""}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="currentKm"
            type="number"
            defaultValue={vehicle.currentKm}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="color"
            defaultValue={vehicle.color || ""}
            placeholder={t("vehicles.color")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <select
            name="fuel"
            defaultValue={vehicle.fuel}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="petrol">petrol</option>
            <option value="diesel">diesel</option>
            <option value="hybrid">hybrid</option>
            <option value="electric">electric</option>
            <option value="lpg">lpg</option>
          </select>
          <select
            name="transmission"
            defaultValue={vehicle.transmission}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="manual">manual</option>
            <option value="automatic">automatic</option>
          </select>
          <textarea
            name="notes"
            defaultValue={vehicle.notes || ""}
            rows={2}
            className="sm:col-span-3 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="btn-primary w-fit"
          >
            {t("save")}
          </button>
        </WorkshopForm>
      ) : null}

      <VehicleLinkRequestPanel
        workshopId={access.workshop.id}
        vehicleId={vehicle.id}
        hasVin={Boolean(vehicle.vin && vehicle.vin.trim().length >= 11)}
        linkState={linkState}
        canWrite={canWrite}
      />
    </div>
  );
}
