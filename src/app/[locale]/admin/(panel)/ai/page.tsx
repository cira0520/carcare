import { getTranslations, setRequestLocale } from "next-intl/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { aiUsageMonths } from "@/lib/db/schema/ai-advisor";
import { users } from "@/lib/db/schema/users";
import { getAdminDashboardMetrics } from "@/features/admin/metrics";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminTable,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminAiPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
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
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <AdminStatCard label={t("metric.aiMonth")} value={m.ai.monthCalls} />
        <AdminStatCard label={t("metric.aiAvg")} value={m.ai.avgPerUser} />
        <AdminStatCard
          label={t("metric.aiCost")}
          value={`€${m.ai.estimatedCostEur}`}
        />
      </div>
      <AdminTable headers={["Email", "Month", "Calls"]}>
        {top.map((r: { email: string; used: number; month: string }, i: number) => (
          <tr key={`${r.email}-${r.month}-${i}`}>
            <td className="px-3 py-2">{r.email}</td>
            <td className="px-3 py-2">{r.month}</td>
            <td className="px-3 py-2">{r.used}</td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
