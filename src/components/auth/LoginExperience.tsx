"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { LoginForm } from "@/components/auth/LoginForm";
import { ClearSessionOnLogin } from "@/components/auth/ClearSessionOnLogin";
import { AdminLoginForm } from "@/features/admin/AdminLoginForm";

type LoginKind = "user" | "admin";

type Props = {
  locale: string;
  next?: string;
  initialKind?: LoginKind;
};

export function LoginExperience({ locale, next, initialKind = "user" }: Props) {
  const t = useTranslations("auth");
  const [kind, setKind] = useState<LoginKind>(initialKind);

  const title = useMemo(() => {
    if (kind === "admin") return t("adminLoginTitle");
    return t("loginTitle");
  }, [kind, t]);

  const subtitle = useMemo(() => {
    if (kind === "admin") return t("adminLoginSubtitle");
    if (next?.includes("workshop")) return t("loginWorkshopSubtitle");
    return t("loginSubtitle");
  }, [kind, next, t]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-[10px] font-semibold tracking-[0.16em] text-accent uppercase">
          {kind === "admin" ? t("adminLoginEyebrow") : t("loginEyebrow")}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted">{subtitle}</p>
      </div>

      <div
        className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-background/40 p-1"
        role="tablist"
        aria-label={t("loginKindLabel")}
      >
        <button
          type="button"
          role="tab"
          aria-selected={kind === "user"}
          onClick={() => setKind("user")}
          className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
            kind === "user"
              ? "bg-accent text-accent-foreground shadow-sm"
              : "text-muted hover:text-foreground"
          }`}
        >
          {t("loginKindUser")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={kind === "admin"}
          onClick={() => setKind("admin")}
          className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
            kind === "admin"
              ? "bg-accent text-accent-foreground shadow-sm"
              : "text-muted hover:text-foreground"
          }`}
        >
          {t("loginKindAdmin")}
        </button>
      </div>

      {kind === "user" ? (
        <>
          <ClearSessionOnLogin />
          <LoginForm next={next} />
        </>
      ) : (
        <div className="auth-enter">
          <AdminLoginForm locale={locale} />
          <p className="mt-4 text-center text-xs text-muted">
            {t("adminLoginHint")}
          </p>
        </div>
      )}
    </div>
  );
}
