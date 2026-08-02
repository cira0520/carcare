import { getTranslations } from "next-intl/server";
import { ShieldCheck, QrCode, Wrench } from "lucide-react";

export async function SocialProof() {
  const t = await getTranslations("socialProof");
  const stats = t.raw("stats") as { value: string; label: string }[];
  const quotes = t.raw("quotes") as { quote: string; name: string; role: string }[];

  return (
    <section className="border-t border-border/70 bg-surface text-foreground">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {stats.map((s, i) => {
            const Icon = [ShieldCheck, QrCode, Wrench][i] ?? ShieldCheck;
            return (
              <div
                key={s.label}
                className="rounded-xl border border-border bg-background p-5"
              >
                <Icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
                <p className="mt-4 font-[family-name:var(--font-display)] text-2xl font-semibold">
                  {s.value}
                </p>
                <p className="mt-1 text-sm text-muted">{s.label}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {quotes.map((q) => (
            <blockquote
              key={q.name}
              className="rounded-xl border border-border bg-background p-6"
            >
              <p className="text-base leading-relaxed text-foreground">
                “{q.quote}”
              </p>
              <footer className="mt-4 text-sm text-muted">
                <span className="font-medium text-foreground">{q.name}</span>
                {" · "}
                {q.role}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
