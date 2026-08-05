"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "@/i18n/navigation";
import { SESSION_IDLE_MS } from "@/lib/auth/cookies";

const ACTIVITY_EVENTS = [
  "mousemove",
  "mousedown",
  "keydown",
  "touchstart",
  "scroll",
  "visibilitychange",
] as const;

/**
 * Client-side idle watchdog for authenticated shells.
 * Server also enforces idle via sessions.last_seen_at — this logs out promptly
 * without waiting for the next navigation.
 */
export function IdleSessionGuard() {
  const router = useRouter();
  const lastActivity = useRef(Date.now());
  const loggingOut = useRef(false);

  useEffect(() => {
    const mark = () => {
      if (document.visibilityState === "hidden") return;
      lastActivity.current = Date.now();
    };

    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, mark, { passive: true });
    }

    const timer = window.setInterval(async () => {
      if (loggingOut.current) return;
      if (Date.now() - lastActivity.current < SESSION_IDLE_MS) return;
      loggingOut.current = true;
      try {
        await fetch("/api/v1/auth/logout", {
          method: "POST",
          credentials: "same-origin",
        });
      } catch {
        /* still send user to login */
      }
      router.replace("/login?reauth=1");
    }, 30_000);

    return () => {
      window.clearInterval(timer);
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, mark);
      }
    };
  }, [router]);

  return null;
}
