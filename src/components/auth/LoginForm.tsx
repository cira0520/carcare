"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { loginAction, type AuthActionState } from "@/lib/auth/actions";

const initialState: AuthActionState = { ok: false };

const fieldClass =
  "rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent";

type LoginFormProps = {
  next?: string;
};

export function LoginForm({ next }: LoginFormProps) {
  const t = useTranslations("auth");
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}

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
          className={fieldClass}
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
          autoComplete="current-password"
          className={fieldClass}
        />
      </div>

      {state.error ? (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary mt-2">
        {pending ? t("submitting") : t("loginSubmit")}
      </button>

      <p className="text-center text-sm text-muted">
        {t("noAccount")}{" "}
        <Link
          href={
            next?.includes("workshop")
              ? "/register?intent=workshop"
              : "/register?intent=driver"
          }
          className="font-medium text-accent hover:underline"
        >
          {t("registerLink")}
        </Link>
      </p>

      <div className="relative py-1 text-center">
        <span className="bg-transparent px-2 text-xs text-muted">{t("or")}</span>
      </div>

      <Link
        href="/demo"
        className="inline-flex items-center justify-center rounded-xl border border-accent/35 bg-accent/10 px-4 py-2.5 text-sm font-semibold text-accent transition-colors hover:border-accent/55 hover:bg-accent/15"
      >
        {t("tryDemo")}
      </Link>
    </form>
  );
}
