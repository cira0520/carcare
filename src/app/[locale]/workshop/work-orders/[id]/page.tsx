import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect, notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { getWorkOrder } from "@/features/workshop/service/work-orders";
import { getCustomer } from "@/features/workshop/service/customers";
import { getVehicle } from "@/features/workshop/service/vehicles";
import { setWorkOrderStatusAction } from "@/features/workshop/actions";
import { roleHasPermission } from "@/features/workshop/rbac";
import { WORK_ORDER_STATUSES } from "@/lib/db/schema/workshop";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function WorkOrderDetailPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const wo = await getWorkOrder(access.workshop.id, id);
  if (!wo) notFound();

  const [customer, vehicle] = await Promise.all([
    getCustomer(access.workshop.id, wo.customerId),
    getVehicle(access.workshop.id, wo.vehicleId),
  ]);
  const t = await getTranslations("workshop");
  const canWrite = roleHasPermission(access.role, "work_orders.write");

  return (
    <div>
      <Link
        href="/workshop/work-orders"
        className="text-sm text-muted hover:text-foreground"
      >
        ← {t("workOrders.title")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {wo.number}
      </h1>
      <p className="mt-2 text-foreground">{wo.problem}</p>
      <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">{t("workOrders.status")}</dt>
          <dd className="font-medium uppercase">{wo.status}</dd>
        </div>
        <div>
          <dt className="text-muted">{t("workOrders.priority")}</dt>
          <dd className="font-medium">{wo.priority}</dd>
        </div>
        <div>
          <dt className="text-muted">{t("customers.title")}</dt>
          <dd>
            {customer ? (
              <Link
                href={`/workshop/customers/${customer.id}`}
                className="hover:text-accent"
              >
                {customer.firstName} {customer.lastName}
              </Link>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted">{t("vehicles.title")}</dt>
          <dd>
            {vehicle ? (
              <Link
                href={`/workshop/vehicles/${vehicle.id}`}
                className="hover:text-accent"
              >
                {vehicle.make} {vehicle.model}
              </Link>
            ) : (
              "—"
            )}
          </dd>
        </div>
      </dl>

      {canWrite ? (
        <form action={setWorkOrderStatusAction} className="mt-8 flex flex-wrap gap-2">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <input type="hidden" name="workOrderId" value={wo.id} />
          {WORK_ORDER_STATUSES.map((status) => (
            <button
              key={status}
              type="submit"
              name="status"
              value={status}
              disabled={wo.status === status}
              className="rounded border border-border px-3 py-1.5 text-xs font-medium uppercase disabled:opacity-40 hover:border-accent"
            >
              {status}
            </button>
          ))}
        </form>
      ) : null}

      {wo.status === "completed" ? (
        <p className="mt-6 text-sm text-muted">{t("workOrders.recordHint")}</p>
      ) : null}
    </div>
  );
}
