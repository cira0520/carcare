import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listWorkOrders } from "@/features/workshop/service/work-orders";
import { roleHasPermission } from "@/features/workshop/rbac";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function WorkOrdersPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const orders = await listWorkOrders(access.workshop.id);
  const canWrite = roleHasPermission(access.role, "work_orders.write");

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
            {t("workOrders.title")}
          </h1>
          <p className="mt-2 text-muted">{t("workOrders.subtitle")}</p>
        </div>
        {canWrite ? (
          <Link
            href="/workshop/work-orders/new"
            className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("workOrders.new")}
          </Link>
        ) : null}
      </div>

      <ul className="mt-10 divide-y divide-border">
        {orders.length === 0 ? (
          <li className="py-4 text-sm text-muted">{t("workOrders.empty")}</li>
        ) : (
          orders.map((wo) => (
            <li key={wo.id} className="flex items-center justify-between py-3">
              <div>
                <Link
                  href={`/workshop/work-orders/${wo.id}`}
                  className="font-medium text-foreground hover:text-accent"
                >
                  {wo.number}
                </Link>
                <p className="text-sm text-muted line-clamp-1">{wo.problem}</p>
              </div>
              <div className="text-right text-xs text-muted">
                <p className="uppercase">{wo.status}</p>
                <p>{wo.priority}</p>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
