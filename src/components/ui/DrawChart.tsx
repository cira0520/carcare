"use client";

import { useEffect, useRef, useState } from "react";

type DrawChartProps = {
  className?: string;
  points?: string;
};

export function DrawChart({
  className = "",
  points = "0,22 12,18 24,20 36,12 48,14 60,8 80,4",
}: DrawChartProps) {
  const pathRef = useRef<SVGPolylineElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [length, setLength] = useState(0);

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    setLength(el.getTotalLength());
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg viewBox="0 0 80 28" className={className} aria-hidden>
      <polyline
        ref={pathRef}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        style={{
          strokeDasharray: length || undefined,
          strokeDashoffset: visible ? 0 : length || undefined,
          transition:
            "stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </svg>
  );
}
