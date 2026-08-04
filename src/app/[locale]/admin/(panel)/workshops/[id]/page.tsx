import { requireAdminPage } from "@/features/admin/auth/guard";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { adminUpdateWorkshopAction } from "@/features/admin/actions";
import { getWorkshopAdminDetail } from "@/features/admin/workshops";
import {
  AdminBackLink,
  AdminPageHeader,
  AdminStatCard,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string; id: string }> };

export default async function AdminWorkshopDetailPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "workshops:read");
  const t = await getTranslations("admin");
  const data = await getWorkshopAdminDetail(id);
  if (!data) notFound();
  const { workshop: w, stats } = data;

  return (
    <div className="max-w-2xl">
      <AdminBackLink href="/admin/workshops" label={t("workshopsTitle")} />
      <AdminPageHeader title={w.name} description={w.slug} />
      <div className="mb-6 grid gap-3 sm:grid-cols-4">
        <AdminStatCard label={t("metric.employees")} value={stats.members} />
        <AdminStatCard label="Customers" value={stats.customers} />
        <AdminStatCard label={t("nav.vehicles")} value={stats.vehicles} />
        <AdminStatCard label={t("metric.records")} value={stats.records} />
      </div>
      <form
        action={adminUpdateWorkshopAction}
        className="space-y-4 dash-card rounded-xl p-5"
      >
        <input type="hidden" name="workshopId" value={w.id} />
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          <span className="text-muted">{t("col.name")}</span>
          <input
            name="name"
            defaultValue={w.name}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("col.plan")}</span>
          <select
            name="plan"
            defaultValue={w.plan}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          >
            <option value="starter">Starter</option>
            <option value="professional">Professional</option>
            <option value="business">Business</option>
            <option value="enterprise">Enterprise</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="archived"
            value="1"
            defaultChecked={Boolean(w.archivedAt)}
          />
          {t("archiveWorkshop")}
        </label>
        <button
          type="submit"
          className="btn-primary"
        >
          {t("save")}
        </button>
      </form>
    </div>
  );
}
