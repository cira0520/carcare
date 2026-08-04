import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listUsers } from "@/features/admin/users";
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

export default async function AdminUsersPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  await requireAdminPage(locale, "users:read");
  const t = await getTranslations("admin");
  const data = await listUsers({
    q: sp.q,
    plan: sp.plan,
    status: sp.status,
    page: Number(sp.page || 1),
  });

  return (
    <div>
      <AdminPageHeader
        title={t("usersTitle")}
        description={t("usersSubtitle")}
        actions={
          <form action="/api/admin/export/users" method="get">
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
            <option value="free">Free</option>
            <option value="premium">Plus</option>
            <option value="pro">Pro</option>
          </select>
          <select
            name="status"
            defaultValue={sp.status || ""}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">{t("allStatuses")}</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="pending_verification">Pending</option>
          </select>
          <button
            type="submit"
            className="btn-primary"
          >
            {t("filter")}
          </button>
        </form>
      </AdminToolbar>

      <AdminTable
        headers={[t("col.name"), "Email", t("col.plan"), t("col.status"), ""]}
      >
        {data.rows.map((u: (typeof data.rows)[number]) => (
          <tr key={u.id} className="hover:bg-surface/60">
            <td>{u.name || "—"}</td>
            <td className="max-w-[14rem] truncate">{u.email}</td>
            <td>
              <AdminStatusPill status={u.plan} />
            </td>
            <td>
              <AdminStatusPill status={u.status} />
            </td>
            <td>
              <Link
                href={`/admin/users/${u.id}`}
                className="text-accent hover:underline"
              >
                {t("view")}
              </Link>
            </td>
          </tr>
        ))}
      </AdminTable>
      <p className="mt-3 text-xs text-muted">
        {data.total} {t("results")} · {t("page")} {data.page}
      </p>
    </div>
  );
}
