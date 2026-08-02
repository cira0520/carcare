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
  /** Icon-only control — avoids layout overflow in sidebars */
  compact?: boolean;
};

export function ThemeToggle({
  theme,
  tone = "default",
  compact = false,
}: ThemeToggleProps) {
  const t = useTranslations("theme");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = theme === "dark" ? t("switchToLight") : t("switchToDark");

  function onToggle() {
    startTransition(async () => {
      document.documentElement.classList.toggle("dark", next === "dark");
      await setThemeAction(next);
      router.refresh();
    });
  }

  const base =
    tone === "onDark"
      ? "border-white/25 text-hero-ink/90 hover:border-white/50 hover:bg-white/10 hover:text-hero-ink"
      : "border-border bg-background/60 text-muted hover:border-accent/40 hover:bg-surface hover:text-foreground";

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={pending}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border transition-colors disabled:opacity-60 ${
        compact ? "h-9 w-9 p-0" : "px-2.5 py-1.5 text-sm font-medium"
      } ${base}`}
      aria-label={label}
      title={label}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      )}
      {!compact ? (
        <span className="hidden sm:inline">
          {theme === "dark" ? t("light") : t("dark")}
        </span>
      ) : null}
    </button>
  );
}
