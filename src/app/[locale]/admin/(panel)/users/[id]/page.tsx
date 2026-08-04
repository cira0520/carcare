import { requireAdminPage } from "@/features/admin/auth/guard";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  adminActivateMembershipAction,
  adminDeleteUserAction,
  adminResetPasswordAction,
  adminUpdateUserAction,
} from "@/features/admin/actions";
import { adminImpersonateFormAction } from "@/features/admin/auth/actions";
import { getUserAdminDetail } from "@/features/admin/users";
import { AdminBackLink, AdminPageHeader } from "@/features/admin/ui";
import { effectiveUserPlan } from "@/features/billing/plan-membership";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ pw?: string; membership?: string }>;
};

export default async function AdminUserDetailPage({
  params,
  searchParams,
}: Props) {
  const { locale, id } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  await requireAdminPage(locale, "users:read");
  const t = await getTranslations("admin");
  const user = await getUserAdminDetail(id);
  if (!user || user.deletedAt) notFound();

  const effective = effectiveUserPlan({
    plan: user.plan,
    planExpiresAt: user.planExpiresAt,
    planSource: user.planSource,
  });
  const expiresLabel = user.planExpiresAt
    ? user.planExpiresAt.toISOString().slice(0, 10)
    : null;

  return (
    <div className="max-w-2xl">
      <AdminBackLink href="/admin/users" label={t("usersTitle")} />
      <AdminPageHeader title={user.email} description={user.id} />
      {sp.pw ? (
        <p className="mb-4 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm">
          {t("passwordResetOk")}
        </p>
      ) : null}
      {sp.membership ? (
        <p className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm">
          {t("membershipActivated")}
        </p>
      ) : null}

      <div className="mb-6 rounded-xl border border-border bg-surface/60 p-4 text-sm">
        <p className="font-medium text-foreground">{t("membershipStatus")}</p>
        <p className="mt-1 text-muted">
          {t("membershipStatusLine", {
            plan: effective,
            source: user.planSource || "—",
            expires: expiresLabel || t("membershipNoExpiry"),
          })}
        </p>
      </div>

      <form
        action={adminActivateMembershipAction}
        className="mb-6 space-y-4 dash-card rounded-xl border border-accent/25 p-5"
      >
        <input type="hidden" name="userId" value={user.id} />
        <input type="hidden" name="locale" value={locale} />
        <div>
          <p className="text-sm font-semibold text-foreground">
            {t("membershipTitle")}
          </p>
          <p className="mt-1 text-xs text-muted">{t("membershipHint")}</p>
        </div>
        <label className="block text-sm">
          <span className="text-muted">{t("membershipPlan")}</span>
          <select
            name="membershipPlan"
            defaultValue="premium"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          >
            <option value="premium">Premium</option>
            <option value="pro">Pro</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("membershipMonths")}</span>
          <select
            name="months"
            defaultValue="1"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          >
            {[1, 2, 3, 6, 12].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-primary">
          {t("membershipActivate")}
        </button>
      </form>

      <form action={adminUpdateUserAction} className="space-y-4 dash-card rounded-xl p-5">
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
            <option value="premium">Plus</option>
            <option value="pro">Pro</option>
          </select>
          <p className="mt-1 text-xs text-muted">{t("planOverrideHint")}</p>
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
        <button type="submit" className="btn-primary">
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
