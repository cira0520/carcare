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
      ? "border-transparent bg-transparent text-white/50"
      : "border-transparent bg-transparent text-muted";

  const activePill =
    tone === "onDark"
      ? "bg-white/95 text-slate-900 shadow-[0_2px_12px_-4px_rgba(255,255,255,0.5)]"
      : "bg-foreground text-background shadow-sm";

  const idle =
    tone === "onDark"
      ? "text-white/55 hover:bg-white/10 hover:text-white"
      : "hover:bg-foreground/8 hover:text-foreground";

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full p-0.5 text-[11px] font-bold tracking-wider uppercase ${track}`}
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
            className={`min-w-[2.125rem] rounded-full px-2 py-1.5 transition-all duration-200 ${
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
