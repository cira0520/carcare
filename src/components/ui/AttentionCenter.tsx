import type { LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

export type AttentionItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  tone: BadgeTone;
  badge: string;
  icon: LucideIcon;
};

type AttentionCenterProps = {
  title: string;
  emptyLabel: string;
  items: AttentionItem[];
};

export function AttentionCenter({
  title,
  emptyLabel,
  items,
}: AttentionCenterProps) {
  return (
    <section className="dash-card rounded-2xl p-5 md:p-6">
      <h2 className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight text-foreground md:text-lg">
        {title}
      </h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{emptyLabel}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex items-start gap-3 rounded-xl border border-border/50 bg-background/40 px-3 py-3 transition-colors hover:border-accent/35 hover:bg-surface-elevated"
                >
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-surface text-foreground">
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      <Badge tone={item.tone}>{item.badge}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
