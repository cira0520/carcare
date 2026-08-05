"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  registerAction,
  type AuthActionState,
} from "@/lib/auth/actions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { WorkshopCompanyRequirements } from "@/components/auth/WorkshopCompanyRequirements";

const initialState: AuthActionState = { ok: false };

const fieldClass =
  "auth-field rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none";

type RegisterFormProps = {
  intent?: "driver" | "workshop";
};

export function RegisterForm({ intent = "driver" }: RegisterFormProps) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState(registerAction, initialState);
  const isWorkshop = intent === "workshop";

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="intent" value={intent} />
      {isWorkshop ? (
        <input type="hidden" name="next" value="/workshop/onboarding" />
      ) : null}

      {isWorkshop ? (
        <WorkshopCompanyRequirements variant="register" />
      ) : (
        <div className="rounded-xl border border-border/70 bg-surface/60 px-3.5 py-3 text-xs leading-relaxed text-muted">
          {t("driverAccountHint")}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          {isWorkshop ? t("contactPerson") : t("name")}
          {isWorkshop ? (
            <span className="ml-1 text-accent">*</span>
          ) : (
            <span className="ml-1 font-normal text-muted">({t("optional")})</span>
          )}
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required={isWorkshop}
          autoComplete="name"
          placeholder={isWorkshop ? t("contactPersonPlaceholder") : t("namePlaceholder")}
          className={fieldClass}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          {t("email")}
          <span className="ml-1 text-accent">*</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          className={fieldClass}
        />
        <p className="text-xs text-muted">
          {isWorkshop ? t("workshopEmailHint") : t("emailHint")}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-sm font-medium text-foreground"
        >
          {t("password")}
          <span className="ml-1 text-accent">*</span>
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={fieldClass}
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
          className={fieldClass}
        >
          <option value="en">{t("langEn")}</option>
          <option value="sr">{t("langSr")}</option>
          <option value="de">{t("langDe")}</option>
        </select>
      </div>

      {state.error ? (
        <p
          className="auth-alert rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <AuthSubmitButton
        pending={pending}
        pendingLabel={t("submitting")}
        label={
          isWorkshop ? t("registerWorkshopSubmit") : t("registerSubmit")
        }
        className="mt-1"
      />

      <p className="text-center text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link
          href={
            isWorkshop
              ? "/login?next=/workshop/onboarding"
              : "/login"
          }
          className="auth-link"
        >
          {t("signInLink")}
        </Link>
      </p>
    </form>
  );
}
