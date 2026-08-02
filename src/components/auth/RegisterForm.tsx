"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  registerAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const initialState: AuthActionState = { ok: false };

export function RegisterForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState(registerAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          {t("name")}
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          className="rounded border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          {t("email")}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-sm font-medium text-foreground"
        >
          {t("password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        />
        <p className="text-xs text-muted">{t("passwordHint")}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="locale" className="text-sm font-medium text-foreground">
          {t("language")}
        </label>
        <select
          id="locale"
          name="locale"
          defaultValue={locale}
          className="rounded border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        >
          <option value="en">{t("langEn")}</option>
          <option value="sr">{t("langSr")}</option>
        </select>
      </div>

      {state.error ? (
        <p
          className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {pending ? t("submitting") : t("registerSubmit")}
      </button>

      <p className="text-center text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-medium text-accent hover:underline">
          {t("signInLink")}
        </Link>
      </p>
    </form>
  );
}
