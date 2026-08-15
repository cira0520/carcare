import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";

type NextBestActionProps = {
  title: string;
  actionTitle: string;
  reason: string;
  href: string;
  cta: string;
};

/** Only render when a real recommendation exists — never invent. */
export function NextBestAction({
  title,
  actionTitle,
  reason,
  href,
  cta,
}: NextBestActionProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-accent/25 bg-accent/5 p-5 md:p-6">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
        {title}
      </p>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
        {actionTitle}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{reason}</p>
      <Link
        href={href}
        className="btn-primary mt-5 inline-flex !py-2.5"
      >
        {cta}
        <ArrowRight className="ml-1.5 h-4 w-4" strokeWidth={2} aria-hidden />
      </Link>
    </section>
  );
}
