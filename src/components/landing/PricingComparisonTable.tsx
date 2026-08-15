import { Check, Minus } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

export type ComparisonCell = boolean | string;

export type ComparisonRow = {
  label: string;
  free: ComparisonCell;
  plus: ComparisonCell;
  pro: ComparisonCell;
};

type PricingComparisonTableProps = {
  title: string;
  subtitle: string;
  featureLabel: string;
  freeName: string;
  plusName: string;
  proName: string;
  rows: ComparisonRow[];
};

function Cell({ value }: { value: ComparisonCell }) {
  if (typeof value === "string") {
    return (
      <span className="text-sm font-semibold text-foreground dark:text-white/90">
        {value}
      </span>
    );
  }
  if (value) {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-accent">
        <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden />
        <span className="sr-only">Yes</span>
      </span>
    );
  }
  return (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-muted/10 text-muted">
      <Minus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
      <span className="sr-only">No</span>
    </span>
  );
}

export function PricingComparisonTable({
  title,
  subtitle,
  featureLabel,
  freeName,
  plusName,
  proName,
  rows,
}: PricingComparisonTableProps) {
  return (
    <Reveal delay={80} className="mt-14">
      <div className="mx-auto max-w-3xl text-center">
        <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
          {title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
          {subtitle}
        </p>
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-border/80 bg-surface/60 shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[36rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-border/80 bg-background/40">
              <th className="px-4 py-4 text-xs font-semibold tracking-[0.14em] text-muted uppercase md:px-6">
                {featureLabel}
              </th>
              <th className="px-3 py-4 text-center text-sm font-semibold text-foreground md:px-4">
                {freeName}
              </th>
              <th className="px-3 py-4 text-center text-sm font-semibold text-accent md:px-4">
                {plusName}
              </th>
              <th className="px-3 py-4 text-center text-sm font-semibold text-foreground md:px-4">
                {proName}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-border/50 last:border-b-0"
              >
                <th
                  scope="row"
                  className="px-4 py-3.5 text-sm font-medium text-foreground md:px-6"
                >
                  {row.label}
                </th>
                <td className="px-3 py-3.5 text-center md:px-4">
                  <span className="inline-flex justify-center">
                    <Cell value={row.free} />
                  </span>
                </td>
                <td className="bg-accent/[0.04] px-3 py-3.5 text-center md:px-4">
                  <span className="inline-flex justify-center">
                    <Cell value={row.plus} />
                  </span>
                </td>
                <td className="px-3 py-3.5 text-center md:px-4">
                  <span className="inline-flex justify-center">
                    <Cell value={row.pro} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}
