import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader variant="solid" />
      <main className="mesh-bg min-h-[70vh] text-foreground">{children}</main>
      <SiteFooter />
    </>
  );
}
