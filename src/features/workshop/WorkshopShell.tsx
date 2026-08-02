import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { IconSidebarLink, WorkshopNavIcons } from "@/components/ui/IconNav";
import { logoutAction } from "@/lib/auth/actions";
import { getTheme } from "@/lib/theme/get-theme";
import type { Workshop } from "@/lib/db/schema/workshop";
import { roleHasPermission } from "@/features/workshop/rbac";
import type { WorkshopRole } from "@/lib/db/schema/workshop";
import { LayoutDashboard, LogOut } from "lucide-react";

type NavItem = {
  href: string;
  labelKey: string;
  permission?: Parameters<typeof roleHasPermission>[1];
};

const NAV: NavItem[] = [
  { href: "/workshop", labelKey: "nav.dashboard", permission: "dashboard.read" },
  { href: "/workshop/customers", labelKey: "nav.customers", permission: "customers.read" },
  { href: "/workshop/vehicles", labelKey: "nav.vehicles", permission: "vehicles.read" },
  { href: "/workshop/work-orders", labelKey: "nav.workOrders", permission: "work_orders.read" },
  { href: "/workshop/records", labelKey: "nav.records", permission: "records.read" },
  { href: "/workshop/calendar", labelKey: "nav.calendar", permission: "calendar.read" },
  { href: "/workshop/stats", labelKey: "nav.stats", permission: "stats.read" },
  { href: "/workshop/ai", labelKey: "nav.ai", permission: "ai.use" },
  {
    href: "/workshop/communications",
    labelKey: "nav.communications",
    permission: "communications.read",
  },
  { href: "/workshop/team", labelKey: "nav.team", permission: "team.read" },
  { href: "/workshop/billing", labelKey: "nav.billing", permission: "billing.manage" },
  { href: "/workshop/settings", labelKey: "nav.settings", permission: "settings.write" },
  { href: "/workshop/search", labelKey: "nav.search" },
];

type WorkshopShellProps = {
  workshop: Workshop;
  role: WorkshopRole;
  children: React.ReactNode;
};

export async function WorkshopShell({
  workshop,
  role,
  children,
}: WorkshopShellProps) {
  const t = await getTranslations("workshop");
  const theme = await getTheme();

  const links = NAV.filter(
    (item) => !item.permission || roleHasPermission(role, item.permission),
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 md:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo
              variant="header"
              tone={theme === "dark" ? "onDark" : "onLight"}
            />
            <div className="hidden sm:block">
              <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">
                {t("badge")}
              </p>
              <p className="text-sm font-medium text-foreground">
                {workshop.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 rounded px-2 py-1.5 text-sm text-muted hover:text-foreground"
            >
              <LayoutDashboard className="h-4 w-4 opacity-80" strokeWidth={1.75} aria-hidden />
              {t("nav.consumerApp")}
            </Link>
            <ThemeToggle theme={theme} compact />
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded px-2 py-1.5 text-sm font-medium text-foreground hover:text-accent"
              >
                <LogOut className="h-4 w-4 opacity-80" strokeWidth={1.75} aria-hidden />
                {t("nav.logout")}
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-5 py-8 md:px-8">
        <aside className="hidden w-56 shrink-0 md:block">
          <nav className="flex flex-col gap-0.5">
            {links.map((item) => {
              const Icon = WorkshopNavIcons[item.href] || LayoutDashboard;
              return (
                <IconSidebarLink
                  key={item.href}
                  href={item.href}
                  label={t(item.labelKey)}
                  Icon={Icon}
                />
              );
            })}
          </nav>
          <Link
            href={`/s/${workshop.slug}`}
            className="mt-6 block text-xs font-medium text-accent hover:underline"
          >
            {t("nav.publicProfile")}
          </Link>
        </aside>
        <main className="min-w-0 flex-1 text-foreground">{children}</main>
      </div>
    </div>
  );
}
