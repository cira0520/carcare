"use client";

import { useTranslations } from "next-intl";
import type { DemoProfile, DemoProfileId } from "@/components/demo/demoProfiles";
import {
  DEMO_PROFILE_ORDER,
  DEMO_PROFILES,
} from "@/components/demo/demoProfiles";
import { Check } from "lucide-react";

type Props = {
  value: DemoProfileId;
  onChange: (id: DemoProfileId) => void;
  profiles?: Record<DemoProfileId, DemoProfile>;
};

export function DemoProfilePicker({ value, onChange, profiles }: Props) {
  const t = useTranslations("demo");
  const map = profiles ?? DEMO_PROFILES;

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-foreground">{t("profiles.pickTitle")}</p>
      <p className="text-xs text-muted">{t("profiles.pickSubtitle")}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {DEMO_PROFILE_ORDER.map((id) => {
          const profile = map[id];
          const selected = value === id;
          const price =
            profile.priceEur === "0"
              ? t("profiles.freePrice")
              : `€${profile.priceEur}${t("billing.perMonth")}`;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`rounded-xl border p-3 text-left transition-all ${
                selected
                  ? "border-accent bg-accent/10 shadow-[0_0_0_1px_color-mix(in_oklab,var(--accent)_40%,transparent)]"
                  : "border-border bg-background/50 hover:border-accent/40"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{profile.displayName}</p>
                  <p className="mt-0.5 text-xs text-muted">{price}</p>
                </div>
                {selected ? (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {t(`profiles.${id}.hint`)}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DemoProfileSwitcher({
  value,
  onChange,
  profiles,
}: {
  value: DemoProfileId;
  onChange: (id: DemoProfileId) => void;
  profiles?: Record<DemoProfileId, DemoProfile>;
}) {
  const t = useTranslations("demo");
  const map = profiles ?? DEMO_PROFILES;

  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="hidden text-muted lg:inline">{t("profiles.switch")}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as DemoProfileId)}
        className="max-w-[9rem] rounded-lg border border-border bg-background px-2 py-1.5 text-sm font-medium outline-none focus:border-accent sm:max-w-none"
      >
        {DEMO_PROFILE_ORDER.map((id) => (
          <option key={id} value={id}>
            {map[id].displayName}
          </option>
        ))}
      </select>
    </label>
  );
}
