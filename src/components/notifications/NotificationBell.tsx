"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bell, CheckCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  url: string | null;
  readAt: string | null;
  createdAt: string;
};

function relativeTime(iso: string, locale: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (Math.abs(mins) < 60) return rtf.format(-mins, "minute");
  const hours = Math.round(mins / 60);
  if (Math.abs(hours) < 48) return rtf.format(-hours, "hour");
  const days = Math.round(hours / 24);
  return rtf.format(-days, "day");
}

export function NotificationBell() {
  const t = useTranslations("notifications");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/notifications?limit=20");
      if (!res.ok) return;
      const json = (await res.json()) as {
        data: { items: NotificationItem[]; unreadCount: number };
      };
      setItems(json.data.items);
      setUnread(json.data.unreadCount);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => void load(), 60_000);
    return () => window.clearInterval(id);
  }, [load]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!panelRef.current?.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  async function markAll() {
    await fetch("/api/v1/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_all_read" }),
    });
    await load();
  }

  async function markOne(id: string) {
    await fetch("/api/v1/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_read", notificationId: id }),
    });
    await load();
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border/80 bg-background/50 text-foreground transition-colors hover:border-accent/40 hover:text-accent"
        aria-label={t("bellLabel")}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          void load();
        }}
      >
        <Bell className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,22rem)] overflow-hidden rounded-xl border border-border bg-surface shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
            <p className="text-sm font-semibold text-foreground">
              {t("centerTitle")}
            </p>
            {unread > 0 ? (
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                onClick={() => void markAll()}
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden />
                {t("markAllRead")}
              </button>
            ) : null}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-muted">
                {t("empty")}
              </p>
            ) : (
              <ul>
                {items.map((item) => {
                  const href =
                    item.url?.replace(/^\/(en|sr|de)/, "") || "/app";
                  return (
                    <li key={item.id} className="border-b border-border/60 last:border-0">
                      <Link
                        href={href.startsWith("/app") || href.startsWith("/workshop") ? href : "/app"}
                        className={`block px-3 py-3 transition-colors hover:bg-background/60 ${
                          item.readAt ? "opacity-70" : ""
                        }`}
                        onClick={() => {
                          if (!item.readAt) void markOne(item.id);
                          setOpen(false);
                        }}
                      >
                        <p className="text-sm font-medium text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted">
                          {item.body}
                        </p>
                        <p className="mt-1 text-[11px] text-muted">
                          {relativeTime(item.createdAt, locale)}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="border-t border-border px-3 py-2">
            <Link
              href="/app/notifications"
              className="text-xs font-medium text-accent hover:underline"
              onClick={() => setOpen(false)}
            >
              {t("viewAll")}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
