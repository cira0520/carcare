"use client";

import { Link, usePathname } from "@/i18n/navigation";
import type { LucideIcon } from "lucide-react";

type NavLinkProps = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

function isSidebarActive(pathname: string, href: string) {
  if (href === "/workshop") return pathname === "/workshop";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function IconSidebarLink({ href, label, Icon }: NavLinkProps) {
  const pathname = usePathname();
  const active = isSidebarActive(pathname, href);

  return (
    <Link
      href={href}
      className={`nav-chip inline-flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm ${
        active
          ? "bg-accent/15 font-medium text-foreground"
          : "text-muted hover:bg-accent/10 hover:text-accent"
      }`}
    >
      <Icon
        className={`nav-chip-icon h-4 w-4 shrink-0 ${active ? "text-accent opacity-100" : "opacity-80"}`}
        strokeWidth={1.75}
        aria-hidden
      />
      <span>{label}</span>
    </Link>
  );
}
