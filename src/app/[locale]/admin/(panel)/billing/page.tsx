import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAdminDashboardMetrics } from "@/features/admin/metrics";
import { PLAN_ENTITLEMENTS } from "@/features/billing/plans";
import { WORKSHOP_ENTITLEMENTS } from "@/features/workshop/plans";
import { AdminPageHeader, AdminStatCard, AdminTable } from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminBillingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const m = await getAdminDashboardMetrics();

  return (
    <div>
      <AdminPageHeader
        title={t("billingTitle")}
        description={t("billingSubtitle")}
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard label="MRR" value={`€${m.finance.mrr}`} />
        <AdminStatCard label="ARR" value={`€${m.finance.arr}`} />
        <AdminStatCard label="B2C MRR" value={`€${m.finance.b2cMrr}`} />
        <AdminStatCard label="B2B MRR" value={`€${m.finance.b2bMrr}`} />
      </div>
      <h2 className="mb-3 text-sm font-semibold">{t("packages")}</h2>
      <AdminTable headers={[t("col.plan"), "Price EUR", "AI / mo", "Limit"]}>
        {Object.entries(PLAN_ENTITLEMENTS).map(([plan, e]) => (
          <tr key={plan}>
            <td className="px-3 py-2 capitalize">{plan}</td>
            <td className="px-3 py-2">{e.priceEur ?? 0}</td>
            <td className="px-3 py-2">{e.aiMonthly}</td>
            <td className="px-3 py-2">{e.maxVehicles} vehicles</td>
          </tr>
        ))}
        {Object.entries(WORKSHOP_ENTITLEMENTS).map(([plan, e]) => (
          <tr key={`b2b-${plan}`}>
            <td className="px-3 py-2">B2B {plan}</td>
            <td className="px-3 py-2">{e.priceEur ?? 0}</td>
            <td className="px-3 py-2">{e.aiMonthly}</td>
            <td className="px-3 py-2">{e.maxUsers ?? "∞"} users</td>
          </tr>
        ))}
      </AdminTable>
      <p className="mt-4 text-xs text-muted">{t("billingNote")}</p>
    </div>
  );
}
