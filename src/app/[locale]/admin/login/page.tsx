import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { AdminLoginForm } from "@/features/admin/AdminLoginForm";
import { ensureBootstrapAdmin } from "@/features/admin/auth/bootstrap";
import { getAdminSessionUser } from "@/features/admin/auth/session";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminLoginPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await ensureBootstrapAdmin();
  const admin = await getAdminSessionUser();
  if (admin) redirect(`/${locale}/admin`);

  const t = await getTranslations("admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <BrandLogo variant="header" tone="onLight" />
        <p className="mt-2 text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
          {t("badge")}
        </p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-semibold text-foreground">
          {t("loginTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("loginSubtitle")}</p>
        <div className="mt-6">
          <AdminLoginForm locale={locale} />
        </div>
      </div>
    </div>
  );
}
