import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader variant="solid" />
      <main className="min-h-[70vh] bg-background text-foreground">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
