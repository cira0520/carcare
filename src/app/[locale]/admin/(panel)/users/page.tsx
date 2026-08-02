import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listUsers } from "@/features/admin/users";
import { AdminPageHeader, AdminTable } from "@/features/admin/ui";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function AdminUsersPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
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

      <form method="get" className="mb-4 flex flex-wrap gap-2">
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
          <option value="premium">Premium</option>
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
          className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white"
        >
          {t("filter")}
        </button>
      </form>

      <AdminTable
        headers={[
          "ID",
          t("col.name"),
          "Email",
          t("col.country"),
          t("col.plan"),
          t("col.status"),
          t("col.created"),
          "",
        ]}
      >
        {data.rows.map((u: (typeof data.rows)[number]) => (
          <tr key={u.id} className="hover:bg-surface/60">
            <td className="px-3 py-2 font-mono text-xs text-muted">
              {u.id.slice(0, 8)}
            </td>
            <td className="px-3 py-2">{u.name || "—"}</td>
            <td className="px-3 py-2">{u.email}</td>
            <td className="px-3 py-2">{u.country || "—"}</td>
            <td className="px-3 py-2 capitalize">{u.plan}</td>
            <td className="px-3 py-2 capitalize">{u.status}</td>
            <td className="px-3 py-2 text-muted">
              {u.createdAt?.toISOString().slice(0, 10)}
            </td>
            <td className="px-3 py-2">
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
