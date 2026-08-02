import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listMessages } from "@/features/communications/service/messages";
import { retryMessageAction } from "@/features/communications/actions";
import { roleHasPermission } from "@/features/workshop/rbac";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
};

export default async function HistoryPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("communications");
  const statusFilter = sp.status as
    | "failed"
    | "scheduled"
    | "sent"
    | undefined;
  const messages = await listMessages(access.workshop.id, {
    status: statusFilter
      ? statusFilter === "sent"
        ? ["sent", "delivered", "read"]
        : statusFilter
      : undefined,
    limit: 100,
  });
  const canWrite = roleHasPermission(access.role, "communications.write");

  return (
    <div>
      <Link
        href="/workshop/communications"
        className="text-sm text-muted hover:text-foreground"
      >
        ← {t("hub.title")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("history.title")}
      </h1>
      <p className="mt-2 text-muted">{t("history.subtitle")}</p>

      <div className="mt-4 flex flex-wrap gap-3 text-sm">
        <Link href="/workshop/communications/history" className="text-accent hover:underline">
          {t("history.all")}
        </Link>
        <Link href="/workshop/communications/history?status=failed" className="text-accent hover:underline">
          {t("history.failed")}
        </Link>
        <Link href="/workshop/communications/history?status=scheduled" className="text-accent hover:underline">
          {t("history.scheduled")}
        </Link>
        <Link href="/workshop/communications/history?status=sent" className="text-accent hover:underline">
          {t("history.sent")}
        </Link>
      </div>

      <ul className="mt-8 divide-y divide-border">
        {messages.length === 0 ? (
          <li className="py-4 text-sm text-muted">{t("history.empty")}</li>
        ) : (
          messages.map((m) => (
            <li key={m.id} className="py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">
                    {m.createdAt instanceof Date
                      ? m.createdAt.toLocaleString(locale)
                      : String(m.createdAt)}{" "}
                    · {m.channel} · {m.toAddress || "—"}
                  </p>
                  <p className="mt-1 font-medium text-foreground">
                    {m.subject || t("history.noSubject")}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted line-clamp-4">
                    {m.body}
                  </p>
                  {m.error ? (
                    <p className="mt-1 text-xs text-red-600">{m.error}</p>
                  ) : null}
                </div>
                <div className="text-right">
                  <span className="text-xs font-medium uppercase text-muted">
                    {m.status}
                  </span>
                  {canWrite && m.status === "failed" ? (
                    <form action={retryMessageAction} className="mt-2">
                      <input type="hidden" name="locale" value={locale} />
                      <input
                        type="hidden"
                        name="workshopId"
                        value={access.workshop.id}
                      />
                      <input type="hidden" name="messageId" value={m.id} />
                      <button
                        type="submit"
                        className="text-xs text-accent hover:underline"
                      >
                        {t("history.retry")}
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
