import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAdminDashboardMetrics } from "@/features/admin/metrics";
import {
  resolveAllUserPlans,
  resolveAllWorkshopPlans,
} from "@/features/billing/plan-catalog";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { AdminBillingCatalogForm } from "@/features/admin/AdminBillingCatalogForm";
import { AdminPageHeader, AdminStatCard } from "@/features/admin/ui";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export default async function AdminBillingPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const [m, b2c, b2b, admin] = await Promise.all([
    getAdminDashboardMetrics(),
    resolveAllUserPlans(),
    resolveAllWorkshopPlans(),
    getAdminSessionUser(),
  ]);
  const canEdit = Boolean(admin);

  return (
    <div className="max-w-3xl">
      <AdminPageHeader
        title={t("billingTitle")}
        description={t("billingSubtitle")}
      />

      {sp.saved === "1" ? (
        <p
          className="mb-5 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm"
          role="status"
        >
          {t("billingSaved")}
        </p>
      ) : null}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AdminStatCard label="MRR" value={`€${m.finance.mrr}`} />
        <AdminStatCard label="ARR" value={`€${m.finance.arr}`} />
        <AdminStatCard label="B2C" value={`€${m.finance.b2cMrr}`} />
        <AdminStatCard label="B2B" value={`€${m.finance.b2bMrr}`} />
      </div>

      <AdminBillingCatalogForm
        locale={locale}
        canEdit={canEdit}
        b2c={b2c}
        b2b={b2b}
        labels={{
          save: t("save"),
          b2cTitle: t("billingB2c"),
          b2bTitle: t("billingB2b"),
          price: t("billingField.price"),
          maxVehicles: t("billingField.maxVehicles"),
          maxUsers: t("billingField.maxUsers"),
          aiMonthly: t("billingField.aiMonthly"),
        }}
      />

      <p className="mt-5 text-xs text-muted">{t("billingNote")}</p>
    </div>
  );
}
