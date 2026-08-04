import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAdminDashboardMetrics } from "@/features/admin/metrics";
import {
  AdminPageHeader,
  AdminStatCard,
} from "@/features/admin/ui";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminDashboardPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "dashboard:read");
  const t = await getTranslations("admin");
  const m = await getAdminDashboardMetrics();

  return (
    <div className="max-w-4xl">
      <AdminPageHeader
        title={t("dashboardTitle")}
        description={t("dashboardSubtitle")}
      />

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AdminStatCard
          label={t("metric.usersTotal")}
          value={m.users.total}
          href="/admin/users"
        />
        <AdminStatCard
          label={t("metric.workshops")}
          value={m.b2b.total}
          href="/admin/workshops"
        />
        <AdminStatCard
          label="MRR"
          value={`€${m.finance.mrr}`}
          href="/admin/billing"
        />
        <AdminStatCard
          label={t("metric.aiMonth")}
          value={m.ai.monthCalls}
          href="/admin/ai"
        />
      </section>

      <p className="mt-6 text-sm text-muted">
        <Link
          href="/admin/analytics"
          className="font-medium text-accent hover:underline"
        >
          {t("nav.analytics")} →
        </Link>
      </p>
    </div>
  );
}
