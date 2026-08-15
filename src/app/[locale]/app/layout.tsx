import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BrandLogo } from "@/components/landing/BrandLogo";
import {
  AppChromeNav,
  type AppNavIconKey,
} from "@/components/ui/AppChromeNav";
import { logoutAction } from "@/lib/auth/actions";
import { getSessionUser } from "@/lib/auth/session";
import { IdleSessionGuard } from "@/components/auth/IdleSessionGuard";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { EnablePushPrompt } from "@/components/notifications/EnablePushPrompt";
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

  const t = await getTranslations("app");

  const links: { href: string; label: string; iconKey: AppNavIconKey }[] = [
    { href: "/app", label: t("dashboard"), iconKey: "dashboard" },
    { href: "/app/vehicles", label: t("vehicles"), iconKey: "vehicles" },
    { href: "/app/expenses", label: t("expenses"), iconKey: "expenses" },
    { href: "/app/fuel", label: t("fuel"), iconKey: "fuel" },
    { href: "/app/reminders", label: t("reminders"), iconKey: "reminders" },
    { href: "/app/assistant", label: t("assistant"), iconKey: "assistant" },
    { href: "/app/marketplace", label: t("marketplace"), iconKey: "marketplace" },
    { href: "/app/billing", label: t("billing"), iconKey: "billing" },
    { href: "/workshop", label: t("workshop"), iconKey: "workshop" },
    { href: "/app/profile", label: t("profile"), iconKey: "profile" },
  ];

  return (
    <div className="relative min-h-screen app-shell-bg text-foreground">
      <IdleSessionGuard />
      <div
        className="pointer-events-none absolute -right-16 top-0 -z-10 h-72 w-72 rounded-full bg-accent/15 blur-[90px]"
        aria-hidden
      />
      <header className="sticky top-0 z-40 glass-nav">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <BrandLogo variant="header" tone="onDark" />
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
          <div className="border-t border-border/50 py-2.5">
            <AppChromeNav items={links} />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <EnablePushPrompt />
        {children}
      </main>
    </div>
  );
}
