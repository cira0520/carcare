import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { getWorkshopStats } from "@/features/workshop/service/stats";
import { resolveWorkshopPlanEntitlements } from "@/features/billing/plan-catalog";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function StatsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const stats = await getWorkshopStats(access.workshop.id);
  const entitlements = await resolveWorkshopPlanEntitlements(
    access.workshop.plan,
  );
  const maxStatus = Math.max(1, ...stats.byStatus.map((s) => s.count));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("stats.title")}
      </h1>
      <p className="mt-2 text-muted">{t("stats.subtitle")}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: t("stats.customers"), value: stats.customers },
          { label: t("stats.vehicles"), value: stats.vehicles },
          { label: t("stats.openOrders"), value: stats.openWorkOrders },
          { label: t("stats.completed"), value: stats.completedWorkOrders },
          { label: t("stats.records"), value: stats.records },
          {
            label: t("stats.revenue"),
            value: `€${stats.revenueMonth.toFixed(2)}`,
          },
        ].map((m) => (
          <div key={m.label} className="border-b border-border pb-3">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {m.label}
            </p>
            <p className="mt-1 text-2xl font-semibold">{m.value}</p>
          </div>
        ))}
      </div>

      {entitlements.advancedStats ? (
        <section className="mt-10">
          <h2 className="text-lg font-semibold">{t("stats.byStatus")}</h2>
          <ul className="mt-4 space-y-3">
          {stats.byStatus.length === 0 ? (
            <li className="text-sm text-muted">{t("stats.empty")}</li>
          ) : (
            stats.byStatus.map((s) => (
              <li key={s.status}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="uppercase text-muted">{s.status}</span>
                  <span className="font-medium">{s.count}</span>
                </div>
                <div className="h-2 w-full bg-surface">
                  <div
                    className="h-2 bg-accent"
                    style={{ width: `${(s.count / maxStatus) * 100}%` }}
                  />
                </div>
              </li>
            ))
            )}
          </ul>
        </section>
      ) : (
        <section className="mt-10 rounded-xl border border-dashed border-border bg-surface px-5 py-8 text-center">
          <p className="font-medium text-foreground">
            {t("stats.lockedTitle")}
          </p>
          <p className="mt-2 text-sm text-muted">{t("stats.upgradeHint")}</p>
          <Link href="/workshop/billing" className="btn-primary mt-5">
            {t("stats.upgradeCta")}
          </Link>
        </section>
      )}
    </div>
  );
}
