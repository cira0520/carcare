"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

type Quote = {
  quote: string;
  name: string;
  role: string;
};

type TestimonialCarouselProps = {
  quotes: Quote[];
  ariaLabel: string;
};

export function TestimonialCarousel({
  quotes,
  ariaLabel,
}: TestimonialCarouselProps) {
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const total = quotes.length;

  useEffect(() => {
    if (total < 2) return;
    let timeout = 0;
    const id = window.setInterval(() => {
      setFade(false);
      timeout = window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % total);
        setFade(true);
      }, 180);
    }, 5600);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(timeout);
    };
  }, [total]);

  function goTo(next: number) {
    setFade(false);
    window.setTimeout(() => {
      setIndex(next);
      setFade(true);
    }, 160);
  }

  if (total === 0) return null;

  const q = quotes[index]!;

  return (
    <div className="mt-10" aria-roledescription="carousel" aria-label={ariaLabel}>
      <article className="hover-glow landing-card relative rounded-2xl p-6 md:p-8">
        <div className="flex gap-0.5 text-accent" aria-hidden>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
          ))}
        </div>
        <blockquote
          className={`mt-4 transition-all duration-300 ease-out ${
            fade ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          }`}
        >
          <p className="text-base leading-relaxed text-foreground md:text-lg">
            “{q.quote}”
          </p>
          <footer className="mt-6 flex items-center gap-3">
            <span
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 font-[family-name:var(--font-display)] text-sm font-semibold text-accent"
              aria-hidden
            >
              {q.name.slice(0, 1)}
            </span>
            <span className="text-sm text-muted">
              <span className="block font-medium text-foreground">{q.name}</span>
              {q.role}
            </span>
          </footer>
        </blockquote>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden>
            {quotes.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-accent" : "w-1.5 bg-border"
                }`}
                aria-label={`${i + 1}`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border/80 text-muted hover:text-foreground"
              onClick={() => goTo((index - 1 + total) % total)}
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border/80 text-muted hover:text-foreground"
              onClick={() => goTo((index + 1) % total)}
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </article>

      {/* Desktop: also show side cards for remaining quotes when ≥3 */}
      {total >= 3 ? (
        <ul className="mt-4 hidden gap-4 md:grid md:grid-cols-2">
          {quotes
            .filter((_, i) => i !== index)
            .slice(0, 2)
            .map((item) => (
              <li
                key={item.name + item.role}
                className="landing-card rounded-2xl p-5 text-sm text-muted"
              >
                <p className="leading-relaxed text-foreground/90">“{item.quote}”</p>
                <p className="mt-3 font-medium text-foreground">{item.name}</p>
                <p className="text-xs">{item.role}</p>
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  );
}
