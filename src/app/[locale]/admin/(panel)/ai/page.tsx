import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { aiUsageMonths } from "@/lib/db/schema/ai-advisor";
import { users } from "@/lib/db/schema/users";
import { resolveAiConfig } from "@/features/advisor/ai-config";
import { AdminAiConfigForm } from "@/features/admin/AdminAiConfigForm";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { getAdminDashboardMetrics } from "@/features/admin/metrics";
import { can } from "@/features/admin/rbac";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminTable,
} from "@/features/admin/ui";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export default async function AdminAiPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { saved } = await searchParams;
  setRequestLocale(locale);
  await requireAdminPage(locale, "ai:read");
  const t = await getTranslations("admin");
  const admin = await getAdminSessionUser();
  const canEdit = Boolean(admin && can(admin.role, "ai:write"));
  const aiConfig = await resolveAiConfig();
  const m = await getAdminDashboardMetrics();
  const db = await getDb();
  const top = await db
    .select({
      email: users.email,
      used: aiUsageMonths.usedCount,
      month: aiUsageMonths.yearMonth,
    })
    .from(aiUsageMonths)
    .innerJoin(users, eq(aiUsageMonths.userId, users.id))
    .orderBy(desc(aiUsageMonths.usedCount))
    .limit(20);

  return (
    <div>
      <AdminPageHeader title={t("aiTitle")} description={t("aiSubtitle")} />

      <div className="mb-8">
        <AdminAiConfigForm
          locale={locale}
          canEdit={canEdit}
          saved={saved === "1"}
          status={{
            source: aiConfig.source,
            apiKeyHint: aiConfig.apiKeyHint,
            envConfigured: aiConfig.envConfigured,
            dbConfigured: aiConfig.dbConfigured,
            baseUrl: aiConfig.baseUrl,
            model: aiConfig.model,
            temperature: aiConfig.temperature,
          }}
          labels={{
            title: t("aiConfig.title"),
            hint: t("aiConfig.hint"),
            apiKey: t("aiConfig.apiKey"),
            apiKeyPlaceholder: t("aiConfig.apiKeyPlaceholder"),
            clearKey: t("aiConfig.clearKey"),
            baseUrl: t("aiConfig.baseUrl"),
            model: t("aiConfig.model"),
            temperature: t("aiConfig.temperature"),
            presets: t("aiConfig.presets"),
            status: t("aiConfig.status"),
            sourceNone: t("aiConfig.sourceNone"),
            sourceEnv: t("aiConfig.sourceEnv"),
            sourceDb: t("aiConfig.sourceDb"),
            save: t("aiConfig.save"),
            saved: t("aiConfig.saved"),
          }}
        />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <AdminStatCard label={t("metric.aiMonth")} value={m.ai.monthCalls} />
        <AdminStatCard label={t("metric.aiAvg")} value={m.ai.avgPerUser} />
        <AdminStatCard
          label={t("metric.aiCost")}
          value={`€${m.ai.estimatedCostEur}`}
        />
      </div>
      <AdminTable headers={["Email", "Month", "Calls"]}>
        {top.map((r: { email: string; used: number; month: string }, i: number) => (
          <tr key={`${r.email}-${r.month}-${i}`} className="hover:bg-surface/60">
            <td>{r.email}</td>
            <td>{r.month}</td>
            <td>{r.used}</td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
