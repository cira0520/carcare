import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell-bg min-h-screen text-foreground">
      <SiteHeader variant="solid" />
      <main className="min-h-[70vh]">{children}</main>
      <SiteFooter />
    </div>
  );
}
