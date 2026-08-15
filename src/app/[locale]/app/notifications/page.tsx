import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Surface } from "@/components/ui/Surface";
import { EmptyState } from "@/components/ui/EmptyState";
import { NotificationSettingsPanel } from "@/components/notifications/NotificationSettingsPanel";
import { getSessionUser } from "@/lib/auth/session";
import {
  listUserNotifications,
  markAllNotificationsRead,
} from "@/features/notifications/service";
import { Link } from "@/i18n/navigation";
import type { UserNotification } from "@/lib/db/schema";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ markAll?: string }>;
};

export default async function NotificationsPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  if (sp.markAll === "1") {
    await markAllNotificationsRead(user.id);
    redirect(`/${locale}/app/notifications`);
  }

  const t = await getTranslations("notifications");
  const items = await listUserNotifications(user.id, { limit: 50 });

  return (
    <div className="space-y-8">
      <PageHeader title={t("pageTitle")} subtitle={t("pageSubtitle")} />

      <Surface tone="glass" className="max-w-2xl">
        <NotificationSettingsPanel />
      </Surface>

      <Surface tone="glass" className="max-w-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-foreground">
            {t("centerTitle")}
          </h2>
          <Link
            href="/app/notifications?markAll=1"
            className="text-xs font-medium text-accent hover:underline"
          >
            {t("markAllRead")}
          </Link>
        </div>
        {items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={t("emptyTitle")}
            description={t("emptyHint")}
            className="border-0 bg-transparent py-10 shadow-none"
          />
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item: UserNotification) => (
              <li key={item.id} className="py-3">
                <p className="text-sm font-medium text-foreground">
                  {item.title}
                </p>
                <p className="mt-0.5 text-sm text-muted">{item.body}</p>
                <p className="mt-1 text-xs text-muted">
                  {item.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                  {item.readAt ? "" : ` · ${t("unread")}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Surface>
    </div>
  );
}
