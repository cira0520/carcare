"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Eye, EyeOff } from "lucide-react";
import { loginAction, type AuthActionState } from "@/lib/auth/actions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormField, fieldInputClass } from "@/components/ui/FormField";

const initialState: AuthActionState = { ok: false };

type LoginFormProps = {
  next?: string;
};

export function LoginForm({ next }: LoginFormProps) {
  const t = useTranslations("auth");
  const [state, action, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="flex flex-col gap-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <FormField id="email" label={t("email")}>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={fieldInputClass}
          aria-invalid={Boolean(state.error)}
        />
      </FormField>

      <FormField id="password" label={t("password")}>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            className={`${fieldInputClass} pr-11`}
            aria-invalid={Boolean(state.error)}
          />
          <button
            type="button"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-muted transition-colors hover:text-foreground"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? t("hidePassword") : t("showPassword")}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            )}
          </button>
        </div>
      </FormField>

      {state.error ? (
        <p
          className="rounded-xl border border-danger/30 bg-[var(--danger-bg)] px-3 py-2.5 text-sm text-danger"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <AuthSubmitButton
        pending={pending}
        pendingLabel={t("submitting")}
        label={t("loginSubmit")}
        className="mt-2"
      />

      <p className="text-center text-xs text-muted" title={t("forgotPasswordUnavailable")}>
        {t("forgotPassword")}
      </p>

      <p className="text-center text-sm text-muted">
        {t("noAccount")}{" "}
        <Link
          href={
            next?.includes("workshop")
              ? "/register?intent=workshop"
              : "/register?intent=driver"
          }
          className="font-semibold text-accent hover:text-accent-strong"
        >
          {t("registerLink")}
        </Link>
      </p>

      <div className="relative py-1 text-center">
        <span className="text-xs text-muted">{t("or")}</span>
      </div>

      <Link
        href="/demo"
        className="inline-flex items-center justify-center rounded-xl border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-accent/40"
      >
        {t("tryDemo")}
      </Link>
    </form>
  );
}
