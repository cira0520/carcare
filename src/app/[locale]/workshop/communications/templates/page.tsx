import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listTemplates } from "@/features/communications/service/templates";
import { CommForm } from "@/features/communications/CommForm";
import {
  saveTemplateAction,
  archiveTemplateAction,
  seedTemplatesAction,
} from "@/features/communications/actions";
import { COMM_TRIGGER_KEYS, COMM_CHANNELS } from "@/lib/db/schema/communications";
import { TEMPLATE_VARIABLES } from "@/features/communications/templates/render";
import { roleHasPermission } from "@/features/workshop/rbac";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function TemplatesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("communications");
  const templates = await listTemplates(access.workshop.id);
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
        {t("templates.title")}
      </h1>
      <p className="mt-2 text-muted">{t("templates.subtitle")}</p>
      <p className="mt-2 text-xs text-muted">
        {t("templates.vars")}:{" "}
        {TEMPLATE_VARIABLES.map((v) => `{{${v}}}`).join(" ")}
      </p>

      {canWrite ? (
        <div className="mt-4">
          <form action={seedTemplatesAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="workshopId" value={access.workshop.id} />
            <button type="submit" className="text-sm text-accent hover:underline">
              {t("templates.seed")}
            </button>
          </form>
        </div>
      ) : null}

      {canWrite ? (
        <CommForm
          action={saveTemplateAction}
          className="mt-8 grid max-w-2xl gap-3"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <input
            name="name"
            required
            placeholder={t("templates.name")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="subject"
            placeholder={t("templates.subject")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <select
            name="triggerKey"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">{t("templates.noTrigger")}</option>
            {COMM_TRIGGER_KEYS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <select
            name="channel"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">{t("templates.anyChannel")}</option>
            {COMM_CHANNELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            name="templateLocale"
            defaultValue="sr"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="sr">sr</option>
            <option value="en">en</option>
          </select>
          <textarea
            name="body"
            required
            rows={6}
            placeholder={t("templates.body")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-fit rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("templates.create")}
          </button>
        </CommForm>
      ) : null}

      <ul className="mt-10 divide-y divide-border">
        {templates.length === 0 ? (
          <li className="py-4 text-sm text-muted">{t("templates.empty")}</li>
        ) : (
          templates.map((tmpl) => (
            <li key={tmpl.id} className="py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-foreground">{tmpl.name}</p>
                  <p className="text-xs text-muted">
                    {[tmpl.triggerKey, tmpl.channel, tmpl.locale]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-muted line-clamp-3">
                    {tmpl.body}
                  </p>
                </div>
                {canWrite ? (
                  <form action={archiveTemplateAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input
                      type="hidden"
                      name="workshopId"
                      value={access.workshop.id}
                    />
                    <input type="hidden" name="templateId" value={tmpl.id} />
                    <button
                      type="submit"
                      className="text-xs text-muted hover:text-foreground"
                    >
                      {t("templates.archive")}
                    </button>
                  </form>
                ) : null}
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
