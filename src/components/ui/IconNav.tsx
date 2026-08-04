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
      className="nav-chip inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-muted hover:bg-accent/8 hover:text-accent"
    >
      <Icon className={`nav-chip-icon ${iconProps.className}`} strokeWidth={iconProps.strokeWidth} aria-hidden />
      <span>{label}</span>
    </Link>
  );
}

export { IconSidebarLink } from "./IconSidebarLink";
