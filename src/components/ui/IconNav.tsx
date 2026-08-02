import { Link } from "@/i18n/navigation";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Car,
  Wallet,
  Bell,
  Sparkles,
  CreditCard,
  Wrench,
  User,
  LogOut,
  Users,
  ClipboardList,
  BookMarked,
  CalendarDays,
  BarChart3,
  MessagesSquare,
  UsersRound,
  Settings,
  Search,
} from "lucide-react";

const iconProps = {
  className: "h-4 w-4 shrink-0 opacity-80",
  strokeWidth: 1.75 as const,
};

export const AppNavIcons = {
  dashboard: LayoutDashboard,
  vehicles: Car,
  expenses: Wallet,
  reminders: Bell,
  assistant: Sparkles,
  billing: CreditCard,
  workshop: Wrench,
  profile: User,
  logout: LogOut,
} as const;

export const WorkshopNavIcons: Record<string, LucideIcon> = {
  "/workshop": LayoutDashboard,
  "/workshop/customers": Users,
  "/workshop/vehicles": Car,
  "/workshop/work-orders": ClipboardList,
  "/workshop/records": BookMarked,
  "/workshop/calendar": CalendarDays,
  "/workshop/stats": BarChart3,
  "/workshop/ai": Sparkles,
  "/workshop/communications": MessagesSquare,
  "/workshop/team": UsersRound,
  "/workshop/billing": CreditCard,
  "/workshop/settings": Settings,
  "/workshop/search": Search,
};

type NavLinkProps = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

export function IconNavLink({ href, label, Icon }: NavLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded px-2 py-1.5 text-muted transition-colors hover:text-foreground"
    >
      <Icon className={iconProps.className} strokeWidth={iconProps.strokeWidth} aria-hidden />
      <span>{label}</span>
    </Link>
  );
}

export function IconSidebarLink({ href, label, Icon }: NavLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 rounded px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground"
    >
      <Icon className={iconProps.className} strokeWidth={iconProps.strokeWidth} aria-hidden />
      <span>{label}</span>
    </Link>
  );
}
