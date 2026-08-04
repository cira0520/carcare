"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { ListingTrustTier } from "@/features/marketplace/tiers";

type Preview = {
  tier: ListingTrustTier;
  check: { ok: boolean; missing: string[]; hints: string[] };
  stats: {
    hasVin: boolean;
    serviceCount: number;
    verifiedServiceCount: number;
    documentsCount: number;
    scoreTotal: number | null;
    diagnosticsCaptured: boolean;
    hasReport: boolean;
  };
};

export function TierChecklist({
  locale,
  vehicleId,
  trustTier,
  diagnosticsCaptured,
}: {
  locale: string;
  vehicleId: string;
  trustTier: ListingTrustTier;
  diagnosticsCaptured: boolean;
}) {
  const t = useTranslations("marketplace");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!vehicleId) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      const qs = new URLSearchParams({
        vehicleId,
        tier: trustTier,
        locale,
        diagnostics: diagnosticsCaptured ? "1" : "0",
      });
      void fetch(`/api/v1/marketplace/eligibility?${qs}`)
        .then(async (res) => {
          const json = (await res.json()) as { data?: Preview };
          if (!cancelled && res.ok && json.data) setPreview(json.data);
        })
        .catch(() => {
          if (!cancelled) setPreview(null);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [vehicleId, trustTier, locale, diagnosticsCaptured]);

  if (!vehicleId) {
    return (
      <p className="text-sm text-muted">{t("checklist.pickVehicle")}</p>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-surface/40 px-4 py-3 text-sm">
      <p className="font-medium text-foreground">{t("checklist.title")}</p>
      <p className="mt-1 text-muted">{t("checklist.subtitle")}</p>
      {loading ? (
        <p className="mt-3 text-muted">{t("checklist.loading")}</p>
      ) : null}
      {preview ? (
        <div className="mt-3 space-y-3">
          <p
            className={
              preview.check.ok ? "text-emerald-600" : "text-amber-600"
            }
          >
            {preview.check.ok
              ? t("checklist.ready")
              : t("checklist.missingTitle")}
          </p>
          {preview.check.missing.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5 text-foreground">
              {preview.check.missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ) : null}
          <dl className="grid grid-cols-2 gap-2 text-xs text-muted">
            <div>
              <dt>{t("checklist.vin")}</dt>
              <dd className="text-foreground">
                {preview.stats.hasVin ? "✓" : "—"}
              </dd>
            </div>
            <div>
              <dt>{t("checklist.services")}</dt>
              <dd className="text-foreground">{preview.stats.serviceCount}</dd>
            </div>
            <div>
              <dt>{t("checklist.score")}</dt>
              <dd className="text-foreground">
                {preview.stats.scoreTotal ?? "—"}
              </dd>
            </div>
            <div>
              <dt>{t("checklist.docs")}</dt>
              <dd className="text-foreground">{preview.stats.documentsCount}</dd>
            </div>
          </dl>
          {preview.check.hints[0] ? (
            <p className="text-xs text-muted">{preview.check.hints[0]}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
