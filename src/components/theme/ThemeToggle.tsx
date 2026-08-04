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

  if (compact) {
    const compactClass =
      tone === "onDark"
        ? "border-transparent bg-transparent text-white/80 hover:bg-white/12 hover:text-white"
        : "border-transparent bg-transparent text-foreground hover:bg-foreground/8";

    return (
      <button
        type="button"
        onClick={onToggle}
        disabled={pending}
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 disabled:opacity-60 ${compactClass}`}
        aria-label={label}
        title={label}
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        ) : (
          <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        )}
      </button>
    );
  }

  const track =
    tone === "onDark"
      ? "border-white/20 bg-black/35 text-white/55"
      : "border-border bg-surface text-muted";

  const activePill =
    tone === "onDark"
      ? "bg-white text-slate-900 shadow-sm"
      : "bg-foreground text-background shadow-sm";

  const idle = tone === "onDark" ? "hover:text-white" : "hover:text-foreground";

  return (
    <div
      className={`inline-flex items-center rounded-full border p-0.5 text-xs font-semibold tracking-wide backdrop-blur-sm ${track}`}
      role="group"
      aria-label={t("label")}
    >
      <button
        type="button"
        onClick={() => {
          if (theme !== "light") onToggle();
        }}
        disabled={pending || theme === "light"}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 transition-colors disabled:opacity-100 ${
          theme === "light" ? activePill : idle
        }`}
        aria-pressed={theme === "light"}
        title={t("switchToLight")}
      >
        <Sun className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
        <span className="hidden sm:inline">{t("light")}</span>
      </button>
      <button
        type="button"
        onClick={() => {
          if (theme !== "dark") onToggle();
        }}
        disabled={pending || theme === "dark"}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 transition-colors disabled:opacity-100 ${
          theme === "dark" ? activePill : idle
        }`}
        aria-pressed={theme === "dark"}
        title={t("switchToDark")}
      >
        <Moon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
        <span className="hidden sm:inline">{t("dark")}</span>
      </button>
    </div>
  );
}
