import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { BrandLogo } from "@/components/landing/BrandLogo";
import {
  adminLogoutAllFormAction,
  adminLogoutFormAction,
} from "@/features/admin/auth/actions";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { AdminNav } from "@/features/admin/AdminNav";
import { ADMIN_NAV_GROUPS } from "@/features/admin/nav";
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

  const groups = ADMIN_NAV_GROUPS.map((group) => ({
    groupKey: group.groupKey,
    label: t(`navGroup.${group.groupKey}`),
    items: group.items
      .filter((item) =>
        item.permission
          ? can(admin.role, item.permission as AdminPermission)
          : true,
      )
      .map((item) => ({
        href: item.href,
        label: t(`nav.${item.labelKey}`),
        iconKey: item.iconKey,
      })),
  })).filter((g) => g.items.length > 0);

  const logoTone = theme === "dark" ? "onDark" : "onLight";

  return (
    <div className="relative min-h-screen app-shell-bg text-foreground md:flex">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-40 landing-radial"
        aria-hidden
      />
      <aside className="border-b border-border/80 bg-surface/90 backdrop-blur-xl md:flex md:w-52 md:shrink-0 md:flex-col md:overflow-hidden md:border-r md:border-b-0">
        <div className="border-b border-border/60 px-3 py-4">
          <BrandLogo
            variant="header"
            tone={logoTone}
            className="max-w-full origin-left scale-90"
          />
          <p className="mt-1 text-[10px] font-semibold tracking-[0.14em] text-accent uppercase">
            {t("badge")}
          </p>
        </div>

        <AdminNav groups={groups} />

        <div className="mt-auto border-t border-border/60 px-3 py-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-xs text-foreground">
              {admin.email}
            </p>
            <ThemeToggle theme={theme} compact />
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <form action={adminLogoutFormAction}>
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                className="text-xs text-muted transition-colors hover:text-accent"
              >
                {t("logout")}
              </button>
            </form>
            <form action={adminLogoutAllFormAction}>
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                className="text-xs text-muted transition-colors hover:text-accent"
              >
                {t("logoutAll")}
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-5 md:px-6 md:py-6">{children}</main>
    </div>
  );
}
