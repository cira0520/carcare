"use client";

import { useMemo } from "react";
import { Link, usePathname } from "@/i18n/navigation";

export type AnalyticsTab = "overview" | "visitors" | "pages";

type TabItem = {
  id: AnalyticsTab;
  label: string;
  href: string;
};

export function AnalyticsTabs({
  tabs,
  active,
}: {
  tabs: TabItem[];
  active: AnalyticsTab;
}) {
  const pathname = usePathname();

  const items = useMemo(
    () =>
      tabs.map((tab) => ({
        ...tab,
        isActive: active === tab.id || pathname.endsWith(`/analytics/${tab.id}`),
      })),
    [tabs, active, pathname],
  );

  return (
    <nav
      className="mb-5 flex gap-1 overflow-x-auto border-b border-border/70 pb-px"
      aria-label="Analytics sections"
    >
      {items.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          className={
            tab.isActive
              ? "shrink-0 border-b-2 border-accent px-3 py-2 text-sm font-semibold text-foreground"
              : "shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted hover:text-foreground"
          }
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
