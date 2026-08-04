"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { LOCALE_LABELS } from "@/lib/i18n/locale";

type LanguageSwitcherProps = {
  /** Match header chrome: dark hero vs solid light/dark app chrome */
  tone?: "default" | "onDark";
};

export function LanguageSwitcher({ tone = "default" }: LanguageSwitcherProps) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();

  const track =
    tone === "onDark"
      ? "border-white/20 bg-black/35 text-muted dark:text-white/55"
      : "border-border bg-surface text-muted";

  const activePill =
    tone === "onDark"
      ? "bg-white text-slate-900 shadow-sm"
      : "bg-foreground text-background shadow-sm";

  const idle = tone === "onDark" ? "hover:text-white" : "hover:text-foreground";

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full border p-0.5 text-xs font-semibold tracking-wide backdrop-blur-sm ${track}`}
      role="group"
      aria-label="Language"
    >
      {routing.locales.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            onClick={() => router.replace(pathname, { locale: code })}
            className={`min-w-9 rounded-full px-2.5 py-1.5 transition-colors ${
              active ? activePill : idle
            }`}
            aria-pressed={active}
          >
            {LOCALE_LABELS[code]}
          </button>
        );
      })}
    </div>
  );
}
