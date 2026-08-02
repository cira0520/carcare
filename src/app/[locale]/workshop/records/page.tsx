import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listServiceRecords } from "@/features/workshop/service/work-orders";
import { listCustomers } from "@/features/workshop/service/customers";
import { listVehicles } from "@/features/workshop/service/vehicles";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { createRecordAction } from "@/features/workshop/actions";
import { roleHasPermission } from "@/features/workshop/rbac";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function RecordsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const [records, customers, vehicles] = await Promise.all([
    listServiceRecords(access.workshop.id),
    listCustomers(access.workshop.id),
    listVehicles(access.workshop.id),
  ]);
  const canWrite = roleHasPermission(access.role, "records.write");

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("records.title")}
      </h1>
      <p className="mt-2 text-muted">{t("records.subtitle")}</p>

      {canWrite && customers.length > 0 && vehicles.length > 0 ? (
        <WorkshopForm
          action={createRecordAction}
          className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-2"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <select
            name="customerId"
            required
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName}
              </option>
            ))}
          </select>
          <select
            name="vehicleId"
            required
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.make} {v.model}
              </option>
            ))}
          </select>
          <input
            name="servedAt"
            type="date"
            required
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="odometerKm"
            type="number"
            placeholder={t("vehicles.km")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            name="diagnosis"
            placeholder={t("records.diagnosis")}
            rows={2}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            name="workDone"
            placeholder={t("records.workDone")}
            rows={2}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="laborCost"
            placeholder={t("records.labor")}
            defaultValue="0"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="partsCost"
            placeholder={t("records.parts")}
            defaultValue="0"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-fit rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("records.add")}
          </button>
        </WorkshopForm>
      ) : null}

      <ul className="mt-10 divide-y divide-border">
        {records.length === 0 ? (
          <li className="py-4 text-sm text-muted">{t("records.empty")}</li>
        ) : (
          records.map((r: { id: string; servedAt: string; totalCost: string; workDone: string | null; diagnosis: string | null }) => (
            <li key={r.id} className="py-3">
              <div className="flex items-center justify-between gap-4">
                <p className="font-medium text-foreground">{r.servedAt}</p>
                <p className="text-sm text-muted">
                  €{Number(r.totalCost).toFixed(2)}
                </p>
              </div>
              <p className="text-sm text-muted line-clamp-2">
                {r.workDone || r.diagnosis || "—"}
              </p>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
