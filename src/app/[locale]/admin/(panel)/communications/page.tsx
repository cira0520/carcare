import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { desc, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { workshopMessages } from "@/lib/db/schema/communications";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminTable,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminCommsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "comms:read");
  const t = await getTranslations("admin");
  const db = await getDb();

  const [totals] = await db
    .select({
      total: sql<number>`count(*)::int`,
      sent: sql<number>`count(*) filter (where ${workshopMessages.status} = 'sent')::int`,
      failed: sql<number>`count(*) filter (where ${workshopMessages.status} = 'failed')::int`,
    })
    .from(workshopMessages);

  const recent = await db
    .select({
      id: workshopMessages.id,
      channel: workshopMessages.channel,
      status: workshopMessages.status,
      createdAt: workshopMessages.createdAt,
    })
    .from(workshopMessages)
    .orderBy(desc(workshopMessages.createdAt))
    .limit(50);

  return (
    <div>
      <AdminPageHeader title={t("commsTitle")} description={t("commsSubtitle")} />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <AdminStatCard label="Total" value={totals?.total ?? 0} />
        <AdminStatCard label="Sent" value={totals?.sent ?? 0} />
        <AdminStatCard label="Failed" value={totals?.failed ?? 0} />
      </div>
      <AdminTable headers={["Channel", "Status", t("col.when")]}>
        {recent.map((r: (typeof recent)[number]) => (
          <tr key={r.id}>
            <td className="px-3 py-2 capitalize">{r.channel}</td>
            <td className="px-3 py-2 capitalize">{r.status}</td>
            <td className="px-3 py-2 text-xs text-muted">
              {r.createdAt?.toISOString().replace("T", " ").slice(0, 19)}
            </td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
