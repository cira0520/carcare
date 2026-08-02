import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { BrandLogo } from "@/components/landing/BrandLogo";
import {
  adminLogoutAllFormAction,
  adminLogoutFormAction,
} from "@/features/admin/auth/actions";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { ADMIN_NAV } from "@/features/admin/nav";
import { can, type AdminPermission } from "@/features/admin/rbac";
import { getTheme } from "@/lib/theme/get-theme";

export async function AdminPanelShell({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: string;
}) {
  const admin = await getAdminSessionUser();
  if (!admin) redirect(`/${locale}/admin/login`);

  const [t, theme] = await Promise.all([
    getTranslations("admin"),
    getTheme(),
  ]);
  const nav = ADMIN_NAV.filter((item) =>
    item.permission
      ? can(admin.role, item.permission as AdminPermission)
      : true,
  );

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <aside className="border-b border-border bg-surface md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <div>
            <BrandLogo variant="header" tone="onLight" />
            <p className="mt-1 text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
              {t("badge")}
            </p>
          </div>
          <ThemeToggle theme={theme} />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-3 md:flex-1 md:flex-col md:overflow-visible md:px-3 md:pb-6">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted whitespace-nowrap hover:bg-background hover:text-foreground"
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {t(`nav.${item.labelKey}`)}
            </Link>
          ))}
        </nav>
        <div className="border-t border-border px-4 py-4">
          <p className="truncate text-xs text-muted">{admin.email}</p>
          <p className="mt-0.5 text-[10px] tracking-wide text-muted/80 uppercase">
            {admin.role.replaceAll("_", " ")}
          </p>
          <form action={adminLogoutFormAction} className="mt-3">
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="text-xs text-muted hover:text-foreground"
            >
              {t("logout")}
            </button>
          </form>
          <form action={adminLogoutAllFormAction} className="mt-1">
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="text-xs text-muted hover:text-foreground"
            >
              {t("logoutAll")}
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
