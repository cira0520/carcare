import { getTranslations } from "next-intl/server";
import { Surface } from "@/components/ui/Surface";
import { ContactForm } from "@/features/contact/ContactForm";

type Props = {
  namespace: "about" | "contact" | "privacy" | "terms" | "refund";
};

/** Stable anchor from a section heading so long policies stay linkable. */
function slugify(title: string, index: number) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/(^-|-$)/g, "");
  return base ? `${base}` : `section-${index + 1}`;
}

export async function LegalContentPage({ namespace }: Props) {
  const t = await getTranslations(`legal.${namespace}`);
  const paragraphs = t.raw("paragraphs") as string[];
  const sections =
    (t.raw("sections") as { title: string; body: string }[]) || [];
  const anchors = sections.map((s, i) => ({
    id: slugify(s.title, i),
    title: s.title,
  }));
  const showContents = sections.length > 5;

  return (
    <article className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
        {t("eyebrow")}
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t("title")}
      </h1>
      {t.has("updated") ? (
        <p className="mt-3 text-sm text-muted">{t("updated")}</p>
      ) : null}
      <div className="mt-8 space-y-5 text-base leading-relaxed text-muted">
        {paragraphs.map((p) => (
          <p key={p.slice(0, 48)}>{p}</p>
        ))}
      </div>

      {showContents ? (
        <nav className="mt-10 rounded-xl border border-border/70 bg-surface/50 px-5 py-4">
          <ol className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {anchors.map((a) => (
              <li key={a.id}>
                <a
                  href={`#${a.id}`}
                  className="auth-link text-muted hover:text-accent"
                >
                  {a.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      {sections.length > 0 ? (
        <div className="mt-10 space-y-8">
          {sections.map((s, i) => (
            <section key={s.title} id={anchors[i]?.id} className="scroll-mt-24">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
                {s.title}
              </h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-muted">
                {s.body}
              </p>
            </section>
          ))}
        </div>
      ) : null}
      {namespace === "contact" ? (
        <Surface className="mt-10" tone="glass" padding="lg">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
            {t("formTitle")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {t("formIntro")}
          </p>
          <ContactForm />
          <div className="mt-8 border-t border-border/60 pt-6">
            <p className="text-sm font-semibold text-foreground">
              {t("emailLabel")}
            </p>
            <a
              href={`mailto:${t("email")}`}
              className="mt-1 inline-block text-accent hover:underline"
            >
              {t("email")}
            </a>
            {t.has("note") ? (
              <p className="mt-4 text-sm text-muted">{t("note")}</p>
            ) : null}
          </div>
        </Surface>
      ) : null}
    </article>
  );
}
