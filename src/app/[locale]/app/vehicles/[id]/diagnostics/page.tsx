import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { listFaultsForVehicle } from "@/features/faults/service";
import { FaultsPanel } from "@/features/faults/FaultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { TriangleAlert } from "lucide-react";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function VehicleDiagnosticsPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  const t = await getTranslations("diagnosticsPage");
  const tf = await getTranslations("faults");
  const faults = await listFaultsForVehicle(user.id, id);
  const active = faults.filter((f) => f.status === "active");
  const resolved = faults.filter((f) => f.status !== "active");

  return (
    <div className="space-y-8">
      <Link
        href={`/app/vehicles/${id}`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {vehicle.make} {vehicle.model}
      </Link>

      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          active[0] ? (
            <Link href={`/app/assistant?vehicle=${id}`} className="btn-primary">
              {t("analyze")}
            </Link>
          ) : null
        }
      />

      {active.length === 0 && resolved.length === 0 ? (
        <>
          <EmptyState
            icon={TriangleAlert}
            title={t("emptyTitle")}
            description={t("emptyHint")}
          />
          <FaultsPanel vehicleId={id} locale={locale} faults={faults} />
        </>
      ) : (
        <div className="space-y-8">
          <section>
            <div className="mb-3 flex items-center gap-2">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                {t("active")}
              </h2>
              <Badge tone={active.length ? "danger" : "neutral"}>
                {active.length}
              </Badge>
            </div>
            {active.length === 0 ? (
              <p className="text-sm text-muted">{tf("empty")}</p>
            ) : (
              <ul className="space-y-3">
                {active.map((f) => (
                  <li
                    key={f.id}
                    className="dash-card flex flex-wrap items-start justify-between gap-3 rounded-2xl p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {f.kind === "dtc" && f.code ? (
                          <span className="mr-2 font-mono text-accent">
                            {f.code}
                          </span>
                        ) : null}
                        {f.title}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {tf(`kind.${f.kind}`)}
                        {f.severity
                          ? ` · ${tf(`severity.${f.severity}`)}`
                          : ""}
                      </p>
                      {f.description ? (
                        <p className="mt-2 text-sm text-muted">{f.description}</p>
                      ) : (
                        <p className="mt-2 text-sm text-muted">
                          {t("whatItMeans")}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/app/assistant?vehicle=${id}${
                        f.code
                          ? `&q=${encodeURIComponent(f.code)}`
                          : ""
                      }`}
                      className="btn-outline !py-2 text-sm"
                    >
                      {t("analyze")}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {resolved.length > 0 ? (
            <section>
              <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-semibold">
                {t("resolved")}
              </h2>
              <ul className="space-y-2">
                {resolved.map((f) => (
                  <li
                    key={f.id}
                    className="rounded-xl border border-border/60 bg-background/40 px-4 py-3 text-sm text-muted"
                  >
                    {f.code ? (
                      <span className="mr-2 font-mono text-foreground/80">
                        {f.code}
                      </span>
                    ) : null}
                    {f.title}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <FaultsPanel vehicleId={id} locale={locale} faults={faults} />
        </div>
      )}
    </div>
  );
}
