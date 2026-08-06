"use client";

import { Lock } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { DemoProfileId } from "@/components/demo/demoProfiles";

type DemoLockedProps = {
  title: string;
  body: string;
  requiredPlan: DemoProfileId;
  planLabel: string;
  children?: React.ReactNode;
  className?: string;
};

export function DemoLocked({
  title,
  body,
  requiredPlan,
  planLabel,
  children,
  className = "",
}: DemoLockedProps) {
  return (
    <div className={`relative overflow-hidden rounded-xl ${className}`}>
      {children ? (
        <div className="pointer-events-none select-none opacity-40 blur-[1px]">{children}</div>
      ) : null}
      <div
        className={
          children
            ? "absolute inset-0 flex items-center justify-center bg-background/75 p-6 backdrop-blur-[2px]"
            : "flex min-h-[12rem] items-center justify-center dash-card p-6"
        }
      >
        <div className="max-w-sm text-center">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-300">
            <Lock className="h-4 w-4" strokeWidth={2} aria-hidden />
          </span>
          <p className="mt-3 font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-sm text-muted">{body}</p>
          <p className="mt-3 text-xs font-semibold tracking-wide text-accent uppercase">
            {planLabel}
          </p>
          <Link
            href={`/register?plan=${requiredPlan === "plus" ? "premium" : requiredPlan === "business" ? "workshop" : requiredPlan}`}
            className="btn-primary mt-4 inline-flex text-sm"
          >
            Upgrade
          </Link>
        </div>
      </div>
    </div>
  );
}
