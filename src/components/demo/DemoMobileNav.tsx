"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X, type LucideIcon } from "lucide-react";
import { AppNavChip } from "@/components/ui/AppNavChip";

type DemoNavItem<T extends string> = {
  key: T;
  Icon: LucideIcon;
};

type DemoMobileNavProps<T extends string> = {
  items: DemoNavItem<T>[];
  active: T;
  onSelect: (key: T) => void;
  labelFor: (key: T) => string;
  ariaLabel: string;
  menuLabel?: string;
  closeLabel?: string;
};

export function DemoMobileNav<T extends string>({
  items,
  active,
  onSelect,
  labelFor,
  ariaLabel,
  menuLabel = "Menu",
  closeLabel = "Close",
}: DemoMobileNavProps<T>) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const el = navRef.current?.querySelector<HTMLElement>(`[data-nav-key="${active}"]`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [active]);

  function select(key: T) {
    onSelect(key);
    setOpen(false);
  }

  const activeItem = items.find((item) => item.key === active);

  return (
    <>
      <div className="flex items-center justify-between gap-2 border-t border-border/50 py-2 lg:hidden">
        <p className="min-w-0 truncate text-sm font-medium text-foreground">
          {activeItem ? labelFor(activeItem.key) : ""}
        </p>
        <button
          type="button"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-border/80 bg-background/60 px-3 text-sm font-medium"
          aria-expanded={open}
          aria-controls="demo-mobile-nav-drawer"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <X className="h-4 w-4" strokeWidth={2} aria-hidden />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={2} aria-hidden />
          )}
          <span>{open ? closeLabel : menuLabel}</span>
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" id="demo-mobile-nav-drawer">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            aria-label={closeLabel}
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[78vh] overflow-y-auto rounded-t-2xl border-t border-border bg-surface px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" aria-hidden />
            <nav className="grid grid-cols-2 gap-2" aria-label={ariaLabel}>
              {items.map(({ key, Icon }) => (
                <button
                  key={key}
                  type="button"
                  data-nav-key={key}
                  onClick={() => select(key)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm font-medium transition ${
                    active === key
                      ? "border-accent/40 bg-accent/12 text-foreground"
                      : "border-border/70 bg-background/50 text-muted"
                  }`}
                >
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      active === key ? "bg-accent text-white" : "bg-background text-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} aria-hidden />
                  </span>
                  <span className="line-clamp-2 leading-tight">{labelFor(key)}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      ) : null}

      <nav
        ref={navRef}
        className="app-nav-scroll hidden gap-1 overflow-x-auto border-t border-border/50 py-2.5 lg:flex lg:gap-1"
        aria-label={ariaLabel}
      >
        {items.map(({ key, Icon }) => (
          <span key={key} data-nav-key={key}>
            <AppNavChip
              label={labelFor(key)}
              active={active === key}
              Icon={Icon}
              onClick={() => select(key)}
            />
          </span>
        ))}
      </nav>
    </>
  );
}
