import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { ensureCommBootstrap } from "@/features/communications/actions";
import { getNotificationCenterCounts } from "@/features/communications/service/messages";
import { listMessages } from "@/features/communications/service/messages";
import { roleHasPermission } from "@/features/workshop/rbac";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function CommunicationsHubPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  await ensureCommBootstrap(access.workshop.id);

  const t = await getTranslations("communications");
  const counts = await getNotificationCenterCounts(access.workshop.id);
  const recent = await listMessages(access.workshop.id, { limit: 8 });
  const canWrite = roleHasPermission(access.role, "communications.write");

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
            {t("hub.title")}
          </h1>
          <p className="mt-2 text-muted">{t("hub.subtitle")}</p>
        </div>
        {canWrite ? (
          <Link
            href="/workshop/communications/compose"
            className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("hub.compose")}
          </Link>
        ) : null}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: t("hub.sent"), value: counts.sent },
          { label: t("hub.failed"), value: counts.failed },
          { label: t("hub.scheduled"), value: counts.scheduled },
          { label: t("hub.pending"), value: counts.pending },
        ].map((m) => (
          <div key={m.label} className="border-b border-border pb-3">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {m.label}
            </p>
            <p className="mt-1 text-2xl font-semibold">{m.value}</p>
          </div>
        ))}
      </div>

      <nav className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link href="/workshop/communications/compose" className="text-accent hover:underline">
          {t("nav.compose")}
        </Link>
        <Link href="/workshop/communications/templates" className="text-accent hover:underline">
          {t("nav.templates")}
        </Link>
        <Link href="/workshop/communications/history" className="text-accent hover:underline">
          {t("nav.history")}
        </Link>
        {roleHasPermission(access.role, "communications.settings") ? (
          <Link href="/workshop/communications/settings" className="text-accent hover:underline">
            {t("nav.settings")}
          </Link>
        ) : null}
      </nav>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">{t("hub.recent")}</h2>
        <ul className="mt-4 divide-y divide-border">
          {recent.length === 0 ? (
            <li className="py-4 text-sm text-muted">{t("hub.empty")}</li>
          ) : (
            recent.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {m.subject || m.body.slice(0, 60)}
                  </p>
                  <p className="text-xs text-muted">
                    {m.channel} · {m.toAddress || "—"}
                  </p>
                </div>
                <span className="shrink-0 text-xs uppercase text-muted">
                  {m.status}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
