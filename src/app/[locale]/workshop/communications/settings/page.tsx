import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import {
  getOrCreateCommSettings,
  getChannelPriority,
} from "@/features/communications/service/settings";
import { CommForm } from "@/features/communications/CommForm";
import { saveCommSettingsAction } from "@/features/communications/actions";
import {
  COMM_CHANNELS,
  COMM_TRIGGER_KEYS,
} from "@/lib/db/schema/communications";
import { listChannelProviders } from "@/features/communications/channels/registry";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function CommSettingsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("communications");
  const settings = await getOrCreateCommSettings(access.workshop.id);
  const priority = getChannelPriority(settings);
  let enabledTriggers: string[] = [];
  try {
    enabledTriggers = settings.enabledTriggersJson
      ? (JSON.parse(settings.enabledTriggersJson) as string[])
      : [];
  } catch {
    enabledTriggers = [];
  }
  const providers = listChannelProviders();

  return (
    <div>
      <Link
        href="/workshop/communications"
        className="text-sm text-muted hover:text-foreground"
      >
        ← {t("hub.title")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("settings.title")}
      </h1>
      <p className="mt-2 text-muted">{t("settings.subtitle")}</p>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          {t("settings.providers")}
        </h2>
        <ul className="mt-3 space-y-1 text-sm">
          {providers.map((p) => (
            <li key={p.channel} className="flex justify-between gap-4">
              <span>
                {p.channel} ({p.providerId})
              </span>
              <span className="text-muted">
                {p.isConfigured()
                  ? t("settings.configured")
                  : t("settings.stub")}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <CommForm
        action={saveCommSettingsAction}
        className="mt-10 grid max-w-2xl gap-3"
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="workshopId" value={access.workshop.id} />
        <label className="block text-sm">
          <span className="text-muted">{t("settings.displayName")}</span>
          <input
            name="displayName"
            defaultValue={settings.displayName || access.workshop.name}
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("settings.defaultChannel")}</span>
          <select
            name="defaultChannel"
            defaultValue={settings.defaultChannel}
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          >
            {COMM_CHANNELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("settings.priority")}</span>
          <input
            name="channelPriority"
            defaultValue={priority.join(",")}
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-muted">{t("settings.quietStart")}</span>
            <input
              name="quietHoursStart"
              placeholder="22:00"
              defaultValue={settings.quietHoursStart || ""}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted">{t("settings.quietEnd")}</span>
            <input
              name="quietHoursEnd"
              placeholder="07:00"
              defaultValue={settings.quietHoursEnd || ""}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-muted">{t("settings.timezone")}</span>
          <input
            name="timezone"
            defaultValue={settings.timezone}
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("settings.signature")}</span>
          <textarea
            name="signature"
            rows={3}
            defaultValue={settings.signature || ""}
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="autoRepliesEnabled"
            defaultChecked={settings.autoRepliesEnabled}
          />
          {t("settings.autoReplies")}
        </label>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium">{t("settings.triggers")}</legend>
          <div className="mt-2 grid gap-1 sm:grid-cols-2">
            {COMM_TRIGGER_KEYS.filter((k) => k !== "manual").map((k) => (
              <label key={k} className="flex items-center gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  name={`trigger_${k}`}
                  defaultChecked={
                    enabledTriggers.length === 0 || enabledTriggers.includes(k)
                  }
                />
                {k}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          className="mt-4 w-fit rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          {t("settings.save")}
        </button>
      </CommForm>
    </div>
  );
}
