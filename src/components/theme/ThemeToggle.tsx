"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Moon, Sun } from "lucide-react";
import { setThemeAction } from "@/lib/theme/actions";
import type { Theme } from "@/lib/theme/cookies";

type ThemeToggleProps = {
  theme: Theme;
  /** Use on dark hero (landing) where chrome is light-on-dark */
  tone?: "default" | "onDark";
};

export function ThemeToggle({ theme, tone = "default" }: ThemeToggleProps) {
  const t = useTranslations("theme");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next: Theme = theme === "dark" ? "light" : "dark";

  function onToggle() {
    startTransition(async () => {
      document.documentElement.classList.toggle("dark", next === "dark");
      await setThemeAction(next);
      router.refresh();
    });
  }

  const base =
    tone === "onDark"
      ? "border-white/25 text-hero-ink/90 hover:border-white/50 hover:text-hero-ink"
      : "border-border text-muted hover:border-steel/40 hover:text-foreground";

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={pending}
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${base}`}
      aria-label={theme === "dark" ? t("switchToLight") : t("switchToDark")}
      title={theme === "dark" ? t("switchToLight") : t("switchToDark")}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      )}
      <span className="hidden sm:inline">
        {theme === "dark" ? t("light") : t("dark")}
      </span>
    </button>
  );
}
