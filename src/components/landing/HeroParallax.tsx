"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Subtle scroll parallax for the hero media stack. Respects reduced motion. */
export function HeroParallax({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let raf = 0;
    let targetY = 0;
    let currentY = 0;

    function tick() {
      currentY += (targetY - currentY) * 0.08;
      if (el) {
        el.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    function onScroll() {
      targetY = Math.max(-18, Math.min(18, window.scrollY * 0.06));
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className={`will-change-transform ${className}`.trim()}>
      {children}
    </div>
  );
}
