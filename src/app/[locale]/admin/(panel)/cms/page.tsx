import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { cmsPages } from "@/lib/db/schema/admin";
import { AdminPageHeader, AdminTable, AdminEmpty } from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminCmsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "cms:read");
  const t = await getTranslations("admin");
  const db = await getDb();
  const rows = await db
    .select()
    .from(cmsPages)
    .orderBy(desc(cmsPages.updatedAt))
    .limit(50);

  return (
    <div>
      <AdminPageHeader title={t("cmsTitle")} description={t("cmsSubtitle")} />
      {rows.length === 0 ? (
        <AdminEmpty>{t("cmsEmpty")}</AdminEmpty>
      ) : (
        <AdminTable headers={["Slug", "Locale", "Title", "Status"]}>
          {rows.map((r: (typeof rows)[number]) => (
            <tr key={r.id}>
              <td className="px-3 py-2 font-mono text-xs">{r.slug}</td>
              <td className="px-3 py-2">{r.locale}</td>
              <td className="px-3 py-2">{r.title}</td>
              <td className="px-3 py-2 capitalize">{r.status}</td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  );
}
