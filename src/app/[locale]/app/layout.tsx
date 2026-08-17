import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BrandLogo } from "@/components/landing/BrandLogo";
import {
  AppChromeNav,
  type AppNavIconKey,
} from "@/components/ui/AppChromeNav";
import { AppMobileNav } from "@/components/ui/AppMobileNav";
import { logoutAction } from "@/lib/auth/actions";
import { getSessionUser } from "@/lib/auth/session";
import { IdleSessionGuard } from "@/components/auth/IdleSessionGuard";
import { LogOut } from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { EnablePushPrompt } from "@/components/notifications/EnablePushPrompt";
import { AppProviders } from "@/components/ui/AppProviders";
import { logoHomeHref } from "@/lib/auth/logo-home";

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

  const t = await getTranslations("app");

  /** Primary desktop chrome — avoid overcrowding; secondary lives under Profile/More. */
  const links: { href: string; label: string; iconKey: AppNavIconKey }[] = [
    { href: "/app", label: t("dashboard"), iconKey: "dashboard" },
    { href: "/app/vehicles", label: t("vehicles"), iconKey: "vehicles" },
    { href: "/app/assistant", label: t("assistant"), iconKey: "assistant" },
    { href: "/app/expenses", label: t("expenses"), iconKey: "expenses" },
    { href: "/app/fuel", label: t("fuel"), iconKey: "fuel" },
    { href: "/app/reminders", label: t("reminders"), iconKey: "reminders" },
    { href: "/marketplace", label: t("marketplace"), iconKey: "marketplace" },
    { href: "/app/marketplace", label: t("myListings"), iconKey: "marketplace" },
    { href: "/app/reports", label: t("reports"), iconKey: "reports" },
    { href: "/app/billing", label: t("billing"), iconKey: "billing" },
    { href: "/workshop", label: t("workshop"), iconKey: "workshop" },
    { href: "/app/notifications", label: t("notifications"), iconKey: "reminders" },
    { href: "/app/profile", label: t("profile"), iconKey: "profile" },
  ];

  const mobileItems = [
    { href: "/app", label: t("navHome"), icon: "home" as const },
    { href: "/app/vehicles", label: t("navGarage"), icon: "garage" as const },
    { href: "/marketplace", label: t("marketplace"), icon: "market" as const },
    { href: "/app/assistant", label: t("navAi"), icon: "ai" as const },
    { href: "/app/profile", label: t("navMore"), icon: "more" as const },
  ];

  return (
    <AppProviders>
    <div className="relative min-h-screen app-shell-bg text-foreground">
      <IdleSessionGuard />
      <EnablePushPrompt />
      <div
        className="pointer-events-none absolute -right-16 top-0 -z-10 h-72 w-72 rounded-full bg-accent/12 blur-[90px]"
        aria-hidden
      />
      <header className="sticky top-0 z-40 glass-nav">
        <div className="mx-auto max-w-[var(--content-max)] px-5 md:px-8">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <BrandLogo
              variant="header"
              tone="onDark"
              href={logoHomeHref("app")}
            />
            <div className="flex items-center gap-2">
              <NotificationBell />
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background/50 px-3 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  <span className="hidden sm:inline">{t("logout")}</span>
                </button>
              </form>
            </div>
          </div>
          <div className="hidden border-t border-border/50 py-2.5 md:block">
            <AppChromeNav items={links} />
          </div>
        </div>
      </header>
      <main className="app-shell-main mx-auto max-w-[var(--content-max)] px-5 py-8 md:px-8 md:py-10">
        {children}
      </main>
      <AppMobileNav items={mobileItems} />
    </div>
    </AppProviders>
  );
}
