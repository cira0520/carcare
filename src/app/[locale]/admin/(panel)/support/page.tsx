import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { supportTickets } from "@/lib/db/schema/admin";
import {
  AdminEmpty,
  AdminPageHeader,
  AdminStatusPill,
  AdminTable,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminSupportPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "support:read");
  const t = await getTranslations("admin");
  const db = await getDb();
  const rows = await db
    .select()
    .from(supportTickets)
    .orderBy(desc(supportTickets.createdAt))
    .limit(50);

  return (
    <div>
      <AdminPageHeader
        title={t("supportTitle")}
        description={t("supportSubtitle")}
      />
      {rows.length === 0 ? (
        <AdminEmpty>{t("supportEmpty")}</AdminEmpty>
      ) : (
        <AdminTable
          headers={[
            t("col.subject"),
            "Status",
            "Priority",
            t("col.when"),
          ]}
        >
          {rows.map((r: (typeof rows)[number]) => (
            <tr key={r.id} className="hover:bg-surface/60">
              <td>{r.subject}</td>
              <td>
                <AdminStatusPill status={r.status} />
              </td>
              <td>
                <AdminStatusPill status={r.priority} />
              </td>
              <td className="text-xs text-muted">
                {r.createdAt?.toISOString().slice(0, 10)}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  );
}
