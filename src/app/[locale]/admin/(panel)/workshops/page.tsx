import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listWorkshopsAdmin } from "@/features/admin/workshops";
import {
  AdminPageHeader,
  AdminStatusPill,
  AdminTable,
  AdminToolbar,
} from "@/features/admin/ui";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function AdminWorkshopsPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const data = await listWorkshopsAdmin({
    q: sp.q,
    plan: sp.plan,
    page: Number(sp.page || 1),
  });

  return (
    <div>
      <AdminPageHeader
        title={t("workshopsTitle")}
        description={t("workshopsSubtitle")}
        actions={
          <form action="/api/admin/export/workshops" method="get">
            <button
              type="submit"
              className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-surface"
            >
              {t("exportCsv")}
            </button>
          </form>
        }
      />
      <AdminToolbar>
        <form method="get" className="flex flex-wrap items-center gap-2">
          <input
            name="q"
            defaultValue={sp.q}
            placeholder={t("search")}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          <select
            name="plan"
            defaultValue={sp.plan || ""}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">{t("allPlans")}</option>
            <option value="starter">Starter</option>
            <option value="professional">Professional</option>
            <option value="business">Business</option>
            <option value="enterprise">Enterprise</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white"
          >
            {t("filter")}
          </button>
        </form>
      </AdminToolbar>
      <AdminTable
        headers={[
          t("col.name"),
          t("col.city"),
          t("col.country"),
          t("col.plan"),
          t("col.status"),
          t("col.created"),
          "",
        ]}
      >
        {data.rows.map((w: (typeof data.rows)[number]) => (
          <tr key={w.id} className="hover:bg-surface/60">
            <td>
              <div className="font-medium">{w.name}</div>
              <div className="text-xs text-muted">{w.slug}</div>
            </td>
            <td>{w.city || "—"}</td>
            <td>{w.country || "—"}</td>
            <td>
              <AdminStatusPill status={w.plan} />
            </td>
            <td>
              <AdminStatusPill
                status={w.archivedAt ? "archived" : "active"}
              />
            </td>
            <td className="text-muted">
              {w.createdAt?.toISOString().slice(0, 10)}
            </td>
            <td>
              <Link
                href={`/admin/workshops/${w.id}`}
                className="text-accent hover:underline"
              >
                {t("view")}
              </Link>
            </td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}
