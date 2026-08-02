import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { IconNavLink, AppNavIcons } from "@/components/ui/IconNav";
import { logoutAction } from "@/lib/auth/actions";
import { getSessionUser } from "@/lib/auth/session";
import { getTheme } from "@/lib/theme/get-theme";
import { LogOut } from "lucide-react";

type AppLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AppLayout({ children, params }: AppLayoutProps) {
  const { locale } = await params;
  const user = await getSessionUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const [t, theme] = await Promise.all([
    getTranslations("app"),
    getTheme(),
  ]);

  const links = [
    { href: "/app", label: t("dashboard"), Icon: AppNavIcons.dashboard },
    { href: "/app/vehicles", label: t("vehicles"), Icon: AppNavIcons.vehicles },
    { href: "/app/expenses", label: t("expenses"), Icon: AppNavIcons.expenses },
    {
      href: "/app/reminders",
      label: t("reminders"),
      Icon: AppNavIcons.reminders,
    },
    {
      href: "/app/assistant",
      label: t("assistant"),
      Icon: AppNavIcons.assistant,
    },
    { href: "/app/billing", label: t("billing"), Icon: AppNavIcons.billing },
    { href: "/workshop", label: t("workshop"), Icon: AppNavIcons.workshop },
    { href: "/app/profile", label: t("profile"), Icon: AppNavIcons.profile },
  ] as const;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
          <BrandLogo variant="header" tone="onLight" />
          <nav className="flex flex-wrap items-center justify-end gap-1 text-sm md:gap-2">
            {links.map((item) => (
              <IconNavLink
                key={item.href}
                href={item.href}
                label={item.label}
                Icon={item.Icon}
              />
            ))}
            <ThemeToggle theme={theme} />
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded px-2 py-1.5 font-medium text-foreground transition-colors hover:text-accent"
              >
                <LogOut className="h-4 w-4 opacity-80" strokeWidth={1.75} aria-hidden />
                {t("logout")}
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">{children}</main>
    </div>
  );
}
