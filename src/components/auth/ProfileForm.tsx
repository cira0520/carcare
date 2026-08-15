"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  updateProfileAction,
  type AuthActionState,
} from "@/lib/auth/actions";
import { FormField, fieldInputClass } from "@/components/ui/FormField";

const initialState: AuthActionState = { ok: false };

type ProfileFormProps = {
  email: string;
  name: string | null;
  locale: string;
  plan: string;
  phone: string | null;
  preferredReminderChannel: string;
  notifyEmail: boolean;
  notifyWhatsapp: boolean;
  notifyViber: boolean;
  /** Channels with a configured provider — the rest would silently do nothing. */
  availableChannels: { whatsapp: boolean; viber: boolean };
};

export function ProfileForm({
  email,
  name,
  locale,
  plan,
  phone,
  preferredReminderChannel,
  notifyEmail,
  notifyWhatsapp,
  notifyViber,
  availableChannels,
}: ProfileFormProps) {
  const t = useTranslations("profile");
  const ta = useTranslations("auth");
  const tb = useTranslations("billing");
  const router = useRouter();
  const [state, action, pending] = useActionState(
    updateProfileAction,
    initialState,
  );

  useEffect(() => {
    if (!state.ok) return;
    router.refresh();
  }, [state.ok, router]);

  return (
    <form action={action} className="flex max-w-xl flex-col gap-6">
      <section className="dash-card space-y-4 rounded-2xl p-5 md:p-6">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
            {t("sections.account")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("sections.accountHint")}</p>
        </div>

        <FormField id="email" label={ta("email")}>
          <input
            id="email"
            type="email"
            value={email}
            disabled
            className={`${fieldInputClass} opacity-70`}
          />
        </FormField>

        <FormField id="name" label={ta("name")}>
          <input
            id="name"
            name="name"
            type="text"
            defaultValue={name ?? ""}
            autoComplete="name"
            className={fieldInputClass}
          />
        </FormField>

        <FormField id="phone" label={t("phone")} hint={t("phoneHint")}>
          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={phone ?? ""}
            placeholder={t("phonePlaceholder")}
            autoComplete="tel"
            className={fieldInputClass}
          />
        </FormField>

        <FormField id="locale" label={ta("language")}>
          <select
            id="locale"
            name="locale"
            defaultValue={locale}
            className={fieldInputClass}
          >
            <option value="en">{ta("langEn")}</option>
            <option value="sr">{ta("langSr")}</option>
            <option value="de">{ta("langDe")}</option>
          </select>
        </FormField>
      </section>

      <section className="dash-card space-y-4 rounded-2xl p-5 md:p-6">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
            {t("sections.notifications")}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {t("sections.notificationsHint")}
          </p>
        </div>

        <FormField id="preferredReminderChannel" label={t("preferredChannel")}>
          <select
            id="preferredReminderChannel"
            name="preferredReminderChannel"
            defaultValue={
              (preferredReminderChannel === "whatsapp" &&
                availableChannels.whatsapp) ||
              (preferredReminderChannel === "viber" && availableChannels.viber)
                ? preferredReminderChannel
                : "email"
            }
            className={fieldInputClass}
          >
            <option value="email">{t("channels.email")}</option>
            {availableChannels.whatsapp ? (
              <option value="whatsapp">{t("channels.whatsapp")}</option>
            ) : null}
            {availableChannels.viber ? (
              <option value="viber">{t("channels.viber")}</option>
            ) : null}
          </select>
        </FormField>
        {!availableChannels.whatsapp && !availableChannels.viber ? (
          <p className="text-xs text-muted">{t("channelsEmailOnly")}</p>
        ) : null}

        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              name="notifyEmail"
              value="true"
              defaultChecked={notifyEmail}
              className="size-4 rounded border-border"
            />
            {t("channels.email")}
          </label>
          {availableChannels.whatsapp ? (
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                name="notifyWhatsapp"
                value="true"
                defaultChecked={notifyWhatsapp}
                className="size-4 rounded border-border"
              />
              {t("channels.whatsapp")}
            </label>
          ) : null}
          {availableChannels.viber ? (
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                name="notifyViber"
                value="true"
                defaultChecked={notifyViber}
                className="size-4 rounded border-border"
              />
              {t("channels.viber")}
            </label>
          ) : null}
        </div>
      </section>

      <section className="dash-card space-y-3 rounded-2xl p-5 md:p-6">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
          {t("sections.subscription")}
        </h2>
        <p className="text-sm text-muted">
          {tb(
            `plans.${plan === "premium" || plan === "pro" ? plan : "free"}.name`,
          )}
        </p>
        <Link
          href="/app/billing"
          className="inline-block text-sm font-semibold text-accent hover:underline"
        >
          {t("manageBilling")}
        </Link>
      </section>

      <section className="dash-card space-y-2 rounded-2xl p-5 md:p-6">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
          {t("sections.security")}
        </h2>
        <p className="text-sm text-muted">{t("sections.securityHint")}</p>
      </section>

      {state.error ? (
        <p
          className="rounded-xl border border-danger/30 bg-[var(--danger-bg)] px-3 py-2.5 text-sm text-danger"
          role="alert"
        >
          {ta(`errors.${state.error}`)}
        </p>
      ) : null}

      {state.ok ? (
        <p
          className="rounded-xl border border-[var(--success)]/30 bg-[var(--success-bg)] px-3 py-2.5 text-sm text-[var(--success)]"
          role="status"
        >
          {t("saved")}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary mt-1 w-fit">
        {pending ? t("saving") : t("save")}
      </button>
    </form>
  );
}
