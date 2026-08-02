import { getTranslations, setRequestLocale } from "next-intl/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformAdmins, platformAuditLogs } from "@/lib/db/schema/admin";
import { AdminPageHeader, AdminTable } from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminAuditPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const db = await getDb();
  const rows = await db
    .select({
      id: platformAuditLogs.id,
      action: platformAuditLogs.action,
      entityType: platformAuditLogs.entityType,
      entityId: platformAuditLogs.entityId,
      ip: platformAuditLogs.ip,
      createdAt: platformAuditLogs.createdAt,
      email: platformAdmins.email,
    })
    .from(platformAuditLogs)
    .leftJoin(platformAdmins, eq(platformAuditLogs.adminId, platformAdmins.id))
    .orderBy(desc(platformAuditLogs.createdAt))
    .limit(100);

  return (
    <div>
      <AdminPageHeader title={t("auditTitle")} description={t("auditSubtitle")} />
      <AdminTable
        headers={[t("col.when"), "Admin", t("col.action"), "Entity", "IP"]}
      >
        {rows.map((r: (typeof rows)[number]) => (
          <tr key={r.id}>
            <td className="px-3 py-2 text-xs text-muted">
              {r.createdAt?.toISOString().replace("T", " ").slice(0, 19)}
            </td>
            <td className="px-3 py-2 text-sm">{r.email || "—"}</td>
            <td className="px-3 py-2 font-mono text-xs">{r.action}</td>
            <td className="px-3 py-2 text-xs">
              {r.entityType}
              {r.entityId ? `:${r.entityId.slice(0, 8)}` : ""}
            </td>
            <td className="px-3 py-2 text-xs text-muted">{r.ip || "—"}</td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
