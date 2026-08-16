"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  Clock3,
  HeartPulse,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Modal } from "@/components/ui/Modal";

type VehicleSubNavProps = {
  vehicleId: string;
};

const PRIMARY: {
  key: "overview" | "timeline" | "health";
  suffix: string;
  Icon: LucideIcon;
}[] = [
  { key: "overview", suffix: "", Icon: LayoutDashboard },
  { key: "timeline", suffix: "/timeline", Icon: Clock3 },
  { key: "health", suffix: "/health", Icon: HeartPulse },
];

function isActive(pathname: string, vehicleId: string, suffix: string) {
  const base = `/app/vehicles/${vehicleId}`;
  const target = `${base}${suffix}`;
  if (!suffix) {
    return (
      pathname === base ||
      pathname === `${base}/`
    );
  }
  return pathname === target || pathname.startsWith(`${target}/`);
}

/** Mobile secondary nav when inside a vehicle — mirrors Phase 2 in-vehicle IA. */
export function VehicleSubNav({ vehicleId }: VehicleSubNavProps) {
  const t = useTranslations("vehicleNav");
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const moreLinks = [
    { href: `/app/vehicles/${vehicleId}/diagnostics`, label: t("diagnostics") },
    { href: `/app/vehicles/${vehicleId}/passport`, label: t("passport") },
    { href: `/app/vehicles/${vehicleId}/truth`, label: t("truth") },
    { href: `/app/vehicles/${vehicleId}/intelligence`, label: t("intelligence") },
    { href: `/app/vehicles/${vehicleId}/documents/new`, label: t("documents") },
    { href: `/app/expenses?vehicle=${vehicleId}`, label: t("expenses") },
    { href: `/app/vehicles/${vehicleId}/reminders/new`, label: t("reminders") },
    { href: `/app/vehicles/${vehicleId}/truth/transfer`, label: t("transfer") },
    { href: `/app/vehicles/${vehicleId}/report`, label: t("report") },
    { href: `/app/vehicles/${vehicleId}/edit`, label: t("edit") },
  ];

  const moreActive = moreLinks.some(
    (link) =>
      pathname === link.href || pathname.startsWith(`${link.href}/`),
  );

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-40 border-t border-border/70 bg-steel/90 backdrop-blur-xl md:hidden"
        aria-label={t("aria")}
      >
        <ul className="mx-auto flex max-w-lg items-stretch justify-between px-1 py-1">
          {PRIMARY.map(({ key, suffix, Icon }) => {
            const active = isActive(pathname, vehicleId, suffix);
            return (
              <li key={key} className="flex-1">
                <Link
                  href={`/app/vehicles/${vehicleId}${suffix}`}
                  className={`flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-semibold ${
                    active ? "text-accent" : "text-muted"
                  }`}
                >
                  <Icon
                    className="h-4 w-4"
                    strokeWidth={active ? 2.25 : 1.75}
                    aria-hidden
                  />
                  <span>{t(key)}</span>
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={`flex w-full flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-semibold ${
                moreActive ? "text-accent" : "text-muted"
              }`}
              aria-current={moreActive ? "page" : undefined}
            >
              <MoreHorizontal
                className="h-4 w-4"
                strokeWidth={moreActive ? 2.25 : 1.75}
                aria-hidden
              />
              <span>{t("more")}</span>
            </button>
          </li>
        </ul>
      </nav>

      <Modal
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title={t("moreTitle")}
      >
        <ul className="grid gap-2">
          {moreLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setMoreOpen(false)}
                className="flex items-center rounded-xl border border-border/70 bg-background/50 px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-accent/35"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}
