import { getTranslations } from "next-intl/server";
import { ShieldCheck, QrCode, Wrench } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

export async function SocialProof() {
  const t = await getTranslations("socialProof");
  const stats = t.raw("stats") as { value: string; label: string }[];
  const quotes = t.raw("quotes") as {
    quote: string;
    name: string;
    role: string;
  }[];

  return (
    <section className="section-band border-t border-border/70 bg-surface text-foreground">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {stats.map((s, i) => {
            const Icon = [ShieldCheck, QrCode, Wrench][i] ?? ShieldCheck;
            return (
              <Reveal
                key={s.label}
                delay={i * 70}
                className="rounded-xl border border-border/80 bg-background/80 p-5 shadow-[var(--shadow-soft)]"
              >
                <Icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
                <p className="mt-4 font-[family-name:var(--font-display)] text-2xl font-semibold">
                  {s.value}
                </p>
                <p className="mt-1 text-sm text-muted">{s.label}</p>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {quotes.map((q, i) => (
            <Reveal
              key={q.name}
              as="article"
              delay={i * 80}
              className="rounded-xl border border-border/80 bg-background/80 p-6 shadow-[var(--shadow-soft)]"
            >
              <blockquote>
                <p className="text-base leading-relaxed text-foreground">
                  “{q.quote}”
                </p>
                <footer className="mt-4 text-sm text-muted">
                  <span className="font-medium text-foreground">{q.name}</span>
                  {" · "}
                  {q.role}
                </footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
