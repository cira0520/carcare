import type { VehicleTruthSnapshot } from "@/features/truth-engine";
import { ConfidenceBadge, SourceBadge } from "./TruthBadges";
import { Link } from "@/i18n/navigation";

type Labels = {
  integrityTitle: string;
  healthTitle: string;
  integrityHint: string;
  healthHint: string;
  why: string;
  whatWeKnow: string;
  missing: string;
  conflicts: string;
  timeline: string;
  viewReport: string;
  sharePassport: string;
  transferPassport: string;
  carcareVerified: string;
  purchaseTitle: string;
  level: Record<string, string>;
  badge: Record<string, string>;
  components: Record<string, string>;
  resolve: string;
  ignore: string;
  noConflicts: string;
  noMissing: string;
  evidenceScore: string;
  sourcesConfirmed: string;
  viewDetails: string;
};

export function TruthEnginePanel({
  vehicleId,
  snap,
  locale,
  labels,
}: {
  vehicleId: string;
  snap: VehicleTruthSnapshot;
  locale: string;
  labels: Labels;
}) {
  return (
    <section className="mt-8 space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="dash-card rounded-xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {labels.integrityTitle}
          </p>
          <p className="mt-2 text-4xl font-bold tabular-nums text-foreground">
            {snap.integrity.totalScore}
            <span className="text-lg font-semibold text-muted"> / 100</span>
          </p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {labels.level[snap.integrity.level] ?? snap.integrity.level}
          </p>
          <p className="mt-2 text-xs text-muted">{labels.integrityHint}</p>
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold text-accent">
              {labels.why}
            </summary>
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {snap.integrity.reasons.map((r) => (
                <li key={r.code}>
                  {r.type === "plus" ? "✓" : r.type === "minus" ? "⚠" : "·"}{" "}
                  {r.text}
                </li>
              ))}
            </ul>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              {Object.entries(snap.integrity.components).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 border-b border-border/50 py-1">
                  <dt className="text-muted">
                    {labels.components[k] ?? k}
                  </dt>
                  <dd className="font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>

        <div className="dash-card rounded-xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {labels.healthTitle}
          </p>
          <p className="mt-2 text-4xl font-bold tabular-nums text-foreground">
            {snap.health.totalScore}
            <span className="text-lg font-semibold text-muted"> / 100</span>
          </p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {labels.level[snap.health.level] ?? snap.health.level}
          </p>
          <p className="mt-2 text-xs text-muted">{labels.healthHint}</p>
          <ul className="mt-3 space-y-1 text-sm text-muted">
            {snap.health.reasons.slice(0, 4).map((r, i) => (
              <li key={i}>
                {r.type === "plus" ? "✓" : r.type === "minus" ? "⚠" : "·"}{" "}
                {r.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {snap.carcareVerified.eligible ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <p className="text-sm font-bold text-emerald-800 dark:text-emerald-200">
            {labels.carcareVerified}
          </p>
          <p className="mt-1 text-xs text-muted">{snap.carcareVerified.meaning}</p>
          <p className="mt-2 text-sm text-foreground">
            Integrity {snap.carcareVerified.integrity}/100 · Evidence{" "}
            {snap.carcareVerified.evidenceAvg}% · Verified{" "}
            {snap.carcareVerified.verifiedRecords} · Sources{" "}
            {snap.carcareVerified.sources}
          </p>
        </div>
      ) : null}

      <div className="dash-card rounded-xl p-5">
        <h3 className="text-base font-semibold text-foreground">
          {labels.whatWeKnow}
        </h3>
        <ul className="mt-4 divide-y divide-border/70">
          {snap.whatWeKnow.map((item) => (
            <li
              key={item.key}
              className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {item.label}
                </p>
                <p className="text-sm text-foreground/90">{item.value}</p>
                {item.key === "mileage" &&
                snap.mileage.confirmedBySources >= 2 ? (
                  <p className="mt-1 text-xs text-muted">
                    {labels.sourcesConfirmed.replace(
                      "{count}",
                      String(snap.mileage.confirmedBySources),
                    )}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ConfidenceBadge
                  badge={item.badge}
                  label={labels.badge[item.badge] ?? item.badge}
                  confidence={item.confidence}
                />
                <SourceBadge source={item.source} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="dash-card rounded-xl p-5">
          <h3 className="text-base font-semibold text-foreground">
            {labels.missing}
          </h3>
          {snap.missing.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{labels.noMissing}</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {snap.missing.map((m) => (
                <li key={m.code}>⚠ {m.text}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="dash-card rounded-xl p-5">
          <h3 className="text-base font-semibold text-foreground">
            {labels.conflicts}
          </h3>
          {snap.conflicts.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{labels.noConflicts}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {snap.conflicts.map((c) => (
                <li
                  key={c.fingerprint}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm"
                >
                  <p className="font-semibold text-foreground">{c.title}</p>
                  <p className="mt-1 text-muted">{c.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="dash-card rounded-xl p-5">
        <h3 className="text-base font-semibold text-foreground">
          {labels.timeline}
        </h3>
        <ol className="mt-4 space-y-3">
          {snap.timeline.slice(0, 12).map((ev) => {
            const serviceId = ev.id.startsWith("service:")
              ? ev.id.slice("service:".length)
              : null;
            const body = (
              <div>
                <p className="font-medium text-foreground">{ev.title}</p>
                {ev.subtitle ? (
                  <p className="text-xs text-muted">{ev.subtitle}</p>
                ) : null}
                <div className="mt-1 flex flex-wrap gap-2">
                  <SourceBadge source={ev.source} />
                  <ConfidenceBadge
                    badge={
                      ev.verificationStatus === "VERIFIED"
                        ? "verified"
                        : ev.verificationStatus === "SUPPORTED"
                          ? "supported"
                          : ev.verificationStatus === "ESTIMATED"
                            ? "estimated"
                            : ev.verificationStatus === "CONFLICTED"
                              ? "conflicted"
                              : "user_reported"
                    }
                    label={
                      labels.badge[
                        ev.verificationStatus === "VERIFIED"
                          ? "verified"
                          : ev.verificationStatus === "SUPPORTED"
                            ? "supported"
                            : ev.verificationStatus === "ESTIMATED"
                              ? "estimated"
                              : "user_reported"
                      ] ?? ev.verificationStatus
                    }
                    confidence={ev.confidence}
                  />
                  {ev.mileageKm != null ? (
                    <span className="text-xs text-muted">
                      {ev.mileageKm.toLocaleString(locale)} km
                    </span>
                  ) : null}
                  {serviceId ? (
                    <span className="text-xs font-semibold text-accent">
                      {labels.viewDetails} →
                    </span>
                  ) : null}
                </div>
              </div>
            );
            return (
              <li
                key={ev.id}
                className="grid gap-1 border-l-2 border-accent/40 pl-3 text-sm sm:grid-cols-[6.5rem_1fr]"
              >
                <span className="font-mono text-xs text-muted">{ev.date}</span>
                {serviceId ? (
                  <Link
                    href={`/app/vehicles/${vehicleId}/services/${serviceId}`}
                    className="rounded-lg transition-colors hover:bg-background/40"
                  >
                    {body}
                  </Link>
                ) : (
                  body
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="dash-card rounded-xl p-5">
        <h3 className="text-base font-semibold text-foreground">
          {labels.purchaseTitle}
        </h3>
        <p className="mt-2 text-sm font-semibold text-foreground">
          {snap.purchase.recommendation.replace(/_/g, " ")} · risk{" "}
          {snap.purchase.purchaseRisk}
        </p>
        <ul className="mt-2 space-y-1 text-sm text-muted">
          {snap.purchase.reasons.map((r, i) => (
            <li key={`r-${i}`}>✓ {r}</li>
          ))}
          {snap.purchase.warnings.map((w, i) => (
            <li key={`w-${i}`}>⚠ {w}</li>
          ))}
        </ul>
      </div>

      {snap.services.length > 0 ? (
        <div className="dash-card rounded-xl p-5">
          <h3 className="text-base font-semibold text-foreground">
            {labels.evidenceScore}
          </h3>
          <ul className="mt-3 divide-y divide-border/60">
            {snap.services.slice(0, 8).map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 py-2 text-sm"
              >
                <span>
                  {s.servedAt} · {s.title}
                  {s.locked ? (
                    <span className="ml-2 text-xs text-emerald-600">locked</span>
                  ) : null}
                </span>
                <span className="font-semibold tabular-nums">
                  {s.evidenceScore.score}/100
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/app/vehicles/${vehicleId}/passport`}
          className="btn-primary !py-2.5"
        >
          {labels.sharePassport}
        </Link>
        <Link
          href={`/app/vehicles/${vehicleId}/truth/transfer`}
          className="btn-outline !py-2.5"
        >
          {labels.transferPassport}
        </Link>
      </div>
    </section>
  );
}
