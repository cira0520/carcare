import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { countActiveCustomers } from "@/features/workshop/service/customers";
import {
  countOpenWorkOrders,
  listWorkOrders,
  monthRevenue,
} from "@/features/workshop/service/work-orders";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function WorkshopDashboardPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const workshopId = access.workshop.id;

  const [customers, openWo, revenue, todayOrders] = await Promise.all([
    countActiveCustomers(workshopId),
    countOpenWorkOrders(workshopId),
    monthRevenue(workshopId),
    listWorkOrders(workshopId, { day: new Date() }),
  ]);

  const metrics = [
    { label: t("dashboard.customers"), value: String(customers) },
    { label: t("dashboard.openOrders"), value: String(openWo) },
    {
      label: t("dashboard.revenueMonth"),
      value: `€${revenue.toFixed(2)}`,
    },
    {
      label: t("dashboard.today"),
      value: String(todayOrders.length),
    },
  ];

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("dashboard.title")}
      </h1>
      <p className="mt-2 text-muted">{t("dashboard.subtitle")}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="border-b border-border pb-3">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {m.label}
            </p>
            <p className="mt-1 text-2xl font-semibold text-foreground">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-foreground">
            {t("dashboard.todayOrders")}
          </h2>
          <Link
            href="/workshop/work-orders/new"
            className="text-sm font-medium text-accent hover:underline"
          >
            {t("dashboard.newOrder")}
          </Link>
        </div>
        {todayOrders.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{t("dashboard.noToday")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {todayOrders.map((wo) => (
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
                <span className="text-xs font-medium text-muted uppercase">
                  {wo.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-10 text-sm text-muted">{t("dashboard.aiTip")}</p>
    </div>
  );
}
