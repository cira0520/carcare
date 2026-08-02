import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { AdminLoginForm } from "@/features/admin/AdminLoginForm";
import { ensureBootstrapAdmin } from "@/features/admin/auth/bootstrap";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { getTheme } from "@/lib/theme/get-theme";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminLoginPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await ensureBootstrapAdmin();
  const admin = await getAdminSessionUser();
  if (admin) redirect(`/${locale}/admin`);

  const [t, theme] = await Promise.all([
    getTranslations("admin"),
    getTheme(),
  ]);

  return (
    <div className="relative flex min-h-screen items-center justify-center app-shell-bg px-4">
      <div
        className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-accent/20 blur-[100px]"
        aria-hidden
      />
      <div className="glass relative w-full max-w-md rounded-2xl p-8 shadow-[var(--shadow-soft)]">
        <BrandLogo
          variant="header"
          tone={theme === "dark" ? "onDark" : "onLight"}
        />
        <p className="mt-2 text-[10px] font-semibold tracking-[0.16em] text-accent uppercase">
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
