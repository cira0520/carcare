"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  updateProfileAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const initialState: AuthActionState = { ok: false };

type ProfileFormProps = {
  email: string;
  name: string | null;
  locale: string;
  theme: string;
  plan: string;
  phone: string | null;
  preferredReminderChannel: string;
  notifyEmail: boolean;
  notifyWhatsapp: boolean;
  notifyViber: boolean;
};

export function ProfileForm({
  email,
  name,
  locale,
  theme,
  plan,
  phone,
  preferredReminderChannel,
  notifyEmail,
  notifyWhatsapp,
  notifyViber,
}: ProfileFormProps) {
  const t = useTranslations("profile");
  const ta = useTranslations("auth");
  const tt = useTranslations("theme");
  const tb = useTranslations("billing");
  const router = useRouter();
  const [state, action, pending] = useActionState(
    updateProfileAction,
    initialState,
  );

  useEffect(() => {
    if (!state.ok) return;
    const select = document.getElementById("theme") as HTMLSelectElement | null;
    const next = select?.value === "dark" ? "dark" : "light";
    document.documentElement.classList.toggle("dark", next === "dark");
    router.refresh();
  }, [state.ok, router]);

  return (
    <form action={action} className="flex max-w-lg flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          {ta("email")}
        </label>
        <input
          id="email"
          type="email"
          value={email}
          disabled
          className="rounded border border-border bg-background px-3 py-2.5 text-sm text-muted"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          {ta("name")}
        </label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={name ?? ""}
          autoComplete="name"
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="phone" className="text-sm font-medium text-foreground">
          {t("phone")}
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          defaultValue={phone ?? ""}
          placeholder={t("phonePlaceholder")}
          autoComplete="tel"
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
        <p className="text-xs text-muted">{t("phoneHint")}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="locale" className="text-sm font-medium text-foreground">
          {ta("language")}
        </label>
        <select
          id="locale"
          name="locale"
          defaultValue={locale}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        >
          <option value="en">{ta("langEn")}</option>
          <option value="sr">{ta("langSr")}</option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="theme" className="text-sm font-medium text-foreground">
          {tt("label")}
        </label>
        <select
          id="theme"
          name="theme"
          defaultValue={theme === "dark" ? "dark" : "light"}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        >
          <option value="light">{tt("light")}</option>
          <option value="dark">{tt("dark")}</option>
        </select>
      </div>

      <fieldset className="rounded-lg border border-border bg-surface px-3 py-3">
        <legend className="px-1 text-sm font-medium text-foreground">
          {t("notifications")}
        </legend>
        <p className="mb-3 text-xs text-muted">{t("notificationsHint")}</p>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="preferredReminderChannel"
            className="text-sm font-medium text-foreground"
          >
            {t("preferredChannel")}
          </label>
          <select
            id="preferredReminderChannel"
            name="preferredReminderChannel"
            defaultValue={
              preferredReminderChannel === "whatsapp" ||
              preferredReminderChannel === "viber"
                ? preferredReminderChannel
                : "email"
            }
            className="rounded border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            <option value="email">{t("channels.email")}</option>
            <option value="whatsapp">{t("channels.whatsapp")}</option>
            <option value="viber">{t("channels.viber")}</option>
          </select>
        </div>

        <div className="mt-3 flex flex-col gap-2">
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
        </div>
      </fieldset>

      <div className="rounded-lg border border-border bg-surface px-3 py-3">
        <p className="text-sm font-medium text-foreground">{t("plan")}</p>
        <p className="mt-1 text-sm text-muted">
          {tb(`plans.${plan === "premium" || plan === "pro" ? plan : "free"}.name`)}
        </p>
        <Link
          href="/app/billing"
          className="mt-2 inline-block text-sm font-medium text-accent hover:underline"
        >
          {t("manageBilling")}
        </Link>
      </div>

      {state.error ? (
        <p
          className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {ta(`errors.${state.error}`)}
        </p>
      ) : null}

      {state.ok ? (
        <p
          className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          role="status"
        >
          {t("saved")}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 w-fit rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {pending ? t("saving") : t("save")}
      </button>
    </form>
  );
}
