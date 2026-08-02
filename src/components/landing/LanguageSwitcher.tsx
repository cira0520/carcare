"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";

const LABELS: Record<AppLocale, string> = {
  en: "EN",
  sr: "SR",
};

export function LanguageSwitcher() {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div
      className="inline-flex items-center gap-0.5 rounded border border-white/25 bg-black/25 p-0.5 text-xs font-semibold tracking-wide backdrop-blur-sm"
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
            className={`min-w-9 px-2 py-1 transition-colors ${
              active
                ? "bg-hero-ink text-steel"
                : "text-hero-ink/70 hover:text-hero-ink"
            }`}
            aria-pressed={active}
          >
            {LABELS[code]}
          </button>
        );
      })}
    </div>
  );
}
