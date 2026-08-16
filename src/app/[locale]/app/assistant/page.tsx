import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { getAdvisorPanelData } from "@/features/advisor/service";
import { AdvisorChat } from "@/features/advisor/AdvisorChat";
import { VehiclePicker } from "@/features/advisor/VehiclePicker";
import { listFaultsForVehicle } from "@/features/faults/service";
import { FaultsPanel } from "@/features/faults/FaultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Car, Sparkles } from "lucide-react";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ vehicle?: string }>;
};

export default async function AssistantPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { vehicle: vehicleParam } = await searchParams;
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const t = await getTranslations("advisor");
  const vehicles = await listVehiclesForUser(user.id);

  if (vehicles.length === 0) {
    return (
      <div>
        <PageHeader
          eyebrow={t("pageEyebrow")}
          title={t("pageTitle")}
          subtitle={t("pageSubtitle")}
        />
        <EmptyState
          icon={Car}
          title={t("noVehicles")}
          description={t("noVehiclesHint")}
          action={{ href: "/app/vehicles/new", label: t("addVehicle") }}
        />
      </div>
    );
  }

  const selected =
    vehicles.find((v) => v.id === vehicleParam) ?? vehicles[0];

  const [panel, faults] = await Promise.all([
    getAdvisorPanelData(user.id, selected.id),
    listFaultsForVehicle(user.id, selected.id),
  ]);

  if (!panel) redirect(`/${locale}/app/vehicles`);

  return (
    <div>
      <PageHeader
        eyebrow={t("pageEyebrow")}
        title={t("pageTitle")}
        subtitle={t("usingVehicle", {
          vehicle: `${selected.make} ${selected.model} · ${selected.year}`,
        })}
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
            {t("contextBadge")}
          </span>
        }
      />

      <div>
        <VehiclePicker
          vehicles={vehicles}
          selectedId={selected.id}
          locale={locale}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <AdvisorChat
          vehicleId={selected.id}
          locale={locale}
          initialMessages={panel.messages}
          initialQuota={panel.quota}
          tall
          vehicleLabel={`${selected.make} ${selected.model} · ${selected.year} · ${selected.currentKm.toLocaleString(locale)} km`}
        />
        <FaultsPanel
          vehicleId={selected.id}
          locale={locale}
          faults={faults}
        />
      </div>
    </div>
  );
}
