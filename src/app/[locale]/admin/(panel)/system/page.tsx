import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema/users";
import { vehicles } from "@/lib/db/schema/vehicles";
import { workshops } from "@/lib/db/schema/workshop";
import { platformAdminSessions } from "@/lib/db/schema/admin";
import {
  AdminPageHeader,
  AdminStatCard,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminSystemPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "system:read");
  const t = await getTranslations("admin");
  const db = await getDb();

  let dbStatus = "up";
  try {
    await db.execute(sql`SELECT 1`);
  } catch {
    dbStatus = "down";
  }

  const [u] = await db.select({ c: sql<number>`count(*)::int` }).from(users);
  const [v] = await db.select({ c: sql<number>`count(*)::int` }).from(vehicles);
  const [w] = await db.select({ c: sql<number>`count(*)::int` }).from(workshops);
  const [s] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(platformAdminSessions);

  return (
    <div>
      <AdminPageHeader title={t("systemTitle")} description={t("systemSubtitle")} />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard label="Database" value={dbStatus} />
        <AdminStatCard label="API / App" value="ok" />
        <AdminStatCard label="Admin sessions" value={s?.c ?? 0} />
        <AdminStatCard label="Node" value={process.version} />
      </div>
      <h2 className="mb-3 text-sm font-semibold">{t("dbStats")}</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <AdminStatCard label="users" value={u?.c ?? 0} />
        <AdminStatCard label="vehicles" value={v?.c ?? 0} />
        <AdminStatCard label="workshops" value={w?.c ?? 0} />
      </div>
    </div>
  );
}
