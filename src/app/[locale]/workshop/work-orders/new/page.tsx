import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listCustomers } from "@/features/workshop/service/customers";
import { listVehicles } from "@/features/workshop/service/vehicles";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { createWorkOrderAction } from "@/features/workshop/actions";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function NewWorkOrderPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const [customers, vehicles] = await Promise.all([
    listCustomers(access.workshop.id),
    listVehicles(access.workshop.id),
  ]);

  return (
    <div>
      <Link
        href="/workshop/work-orders"
        className="text-sm text-muted hover:text-foreground"
      >
        ← {t("workOrders.title")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("workOrders.new")}
      </h1>

      <WorkshopForm
        action={createWorkOrderAction}
        className="mt-8 grid max-w-2xl gap-3"
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="workshopId" value={access.workshop.id} />
        <select
          name="customerId"
          required
          className="rounded border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">{t("vehicles.selectCustomer")}</option>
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
          <option value="">{t("workOrders.selectVehicle")}</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.make} {v.model} ({v.plate || v.year})
            </option>
          ))}
        </select>
        <textarea
          name="problem"
          required
          rows={3}
          placeholder={t("workOrders.problem")}
          className="rounded border border-border bg-background px-3 py-2 text-sm"
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            name="priority"
            defaultValue="medium"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
          <input
            name="scheduledAt"
            type="datetime-local"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="estimatedHours"
            placeholder={t("workOrders.hours")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <textarea
          name="notes"
          rows={2}
          placeholder={t("workOrders.notes")}
          className="rounded border border-border bg-background px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="w-fit rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          {t("workOrders.create")}
        </button>
      </WorkshopForm>
    </div>
  );
}
