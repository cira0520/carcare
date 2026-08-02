import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  adminDeleteUserAction,
  adminResetPasswordAction,
  adminUpdateUserAction,
} from "@/features/admin/actions";
import { adminImpersonateFormAction } from "@/features/admin/auth/actions";
import { getUserAdminDetail } from "@/features/admin/users";
import { AdminBackLink, AdminPageHeader } from "@/features/admin/ui";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ pw?: string }>;
};

export default async function AdminUserDetailPage({
  params,
  searchParams,
}: Props) {
  const { locale, id } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const user = await getUserAdminDetail(id);
  if (!user || user.deletedAt) notFound();

  return (
    <div className="max-w-2xl">
      <AdminBackLink href="/admin/users" label={t("usersTitle")} />
      <AdminPageHeader title={user.email} description={user.id} />
      {sp.pw ? (
        <p className="mb-4 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm">
          {t("passwordResetOk")}
        </p>
      ) : null}

      <form action={adminUpdateUserAction} className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <input type="hidden" name="userId" value={user.id} />
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          <span className="text-muted">{t("col.name")}</span>
          <input
            name="name"
            defaultValue={user.name ?? ""}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("col.country")}</span>
          <input
            name="country"
            defaultValue={user.country ?? ""}
            maxLength={2}
            placeholder="RS"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("col.plan")}</span>
          <select
            name="plan"
            defaultValue={user.plan}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          >
            <option value="free">Free</option>
            <option value="premium">Premium</option>
            <option value="pro">Pro</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("col.status")}</span>
          <select
            name="status"
            defaultValue={user.status}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          >
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="pending_verification">Pending verification</option>
          </select>
        </label>
        <button
          type="submit"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          {t("save")}
        </button>
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <form
          action={adminImpersonateFormAction}
          className="rounded-xl border border-border p-4"
        >
          <input type="hidden" name="userId" value={user.id} />
          <input type="hidden" name="locale" value={locale} />
          <p className="text-sm font-medium">{t("impersonate")}</p>
          <p className="mt-1 text-xs text-muted">{t("impersonateHint")}</p>
          <button
            type="submit"
            className="mt-3 rounded-lg border border-border px-3 py-2 text-sm hover:bg-surface"
          >
            {t("impersonate")}
          </button>
        </form>

        <form
          action={adminResetPasswordAction}
          className="rounded-xl border border-border p-4"
        >
          <input type="hidden" name="userId" value={user.id} />
          <input type="hidden" name="locale" value={locale} />
          <p className="text-sm font-medium">{t("resetPassword")}</p>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="New password"
            className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          <button
            type="submit"
            className="mt-3 rounded-lg border border-border px-3 py-2 text-sm hover:bg-surface"
          >
            {t("resetPassword")}
          </button>
        </form>
      </div>

      <form
        action={adminDeleteUserAction}
        className="mt-6 rounded-xl border border-red-500/30 p-4"
      >
        <input type="hidden" name="userId" value={user.id} />
        <input type="hidden" name="locale" value={locale} />
        <p className="text-sm font-medium text-red-600 dark:text-red-400">
          {t("deleteUser")}
        </p>
        <p className="mt-1 text-xs text-muted">{t("deleteHint")}</p>
        <input
          name="confirm"
          placeholder="DELETE"
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
        />
        <button
          type="submit"
          className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white"
        >
          {t("deleteUser")}
        </button>
      </form>
    </div>
  );
}
