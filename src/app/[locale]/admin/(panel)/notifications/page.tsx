import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guard";
import { can } from "@/features/admin/rbac";
import { AdminPageHeader, AdminStatCard } from "@/features/admin/ui";
import { getAdminPushStats } from "@/features/admin/push-admin";
import { adminSendPushAction } from "@/features/admin/push-actions";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function AdminNotificationsPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const admin = await requireAdminPage(locale, "comms:read");
  const canWrite = can(admin.role, "comms:write");

  const t = await getTranslations("admin");
  const stats = await getAdminPushStats();
  const confirmCount = sp.confirm ? Number(sp.confirm) : 0;

  return (
    <div>
      <AdminPageHeader
        title={t("nav.notifications")}
        description="Web Push delivery, audiences, and test sends"
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <AdminStatCard label="Users" value={stats.usersTotal} />
        <AdminStatCard label="Push users" value={stats.pushEnabledUsers} />
        <AdminStatCard label="Subscriptions" value={stats.activeSubscriptions} />
        <AdminStatCard label="Notifications" value={stats.notificationsSent} />
        <AdminStatCard label="Push sent" value={stats.pushDelivered} />
        <AdminStatCard
          label="VAPID"
          value={stats.configured ? "OK" : "Off"}
        />
      </div>

      {sp.ok === "1" ? (
        <p className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          Sent to {sp.sent || 0} user(s).
        </p>
      ) : null}
      {sp.error ? (
        <p className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Error: {sp.error}
        </p>
      ) : null}

      {confirmCount > 0 ? (
        <form
          action={adminSendPushAction}
          className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="confirm" value="1" />
          <input type="hidden" name="title" value={sp.title || ""} />
          <input type="hidden" name="body" value={sp.body || ""} />
          <input type="hidden" name="url" value={sp.url || ""} />
          <input type="hidden" name="target" value={sp.target || "all_push"} />
          <p className="text-sm text-foreground">
            You are about to send this notification to{" "}
            <strong>{confirmCount}</strong> users.
          </p>
          <div className="mt-3 flex gap-2">
            <a
              href={`/${locale}/admin/notifications`}
              className="rounded-md border border-border px-3 py-2 text-sm"
            >
              Cancel
            </a>
            <button type="submit" className="btn-primary">
              Send
            </button>
          </div>
        </form>
      ) : null}

      <form
        action={adminSendPushAction}
        className="rounded-lg border border-border bg-surface p-5"
      >
        <input type="hidden" name="locale" value={locale} />
        <h2 className="text-sm font-semibold text-foreground">
          Send notification
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm md:col-span-2">
            Title
            <input
              name="title"
              required
              maxLength={200}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              defaultValue="CarCare Digital"
            />
          </label>
          <label className="text-sm md:col-span-2">
            Message
            <textarea
              name="body"
              required
              maxLength={1000}
              rows={3}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm">
            URL (optional)
            <input
              name="url"
              placeholder={`/${locale}/app`}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
            />
          </label>
          <label className="text-sm">
            Audience
            <select
              name="target"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              defaultValue="test_self"
            >
              <option value="test_self">Test (admin email user)</option>
              <option value="user">Specific user ID</option>
              <option value="free">Free push users</option>
              <option value="paid">Paid push users</option>
              <option value="all_push">All push-enabled users</option>
            </select>
          </label>
          <label className="text-sm md:col-span-2">
            User ID (when audience = specific user)
            <input
              name="userId"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
            />
          </label>
        </div>
        <button type="submit" className="btn-primary mt-4" disabled={!canWrite}>
          Send
        </button>
      </form>
    </div>
  );
}
