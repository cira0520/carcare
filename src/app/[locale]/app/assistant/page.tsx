import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { getAdvisorPanelData } from "@/features/advisor/service";
import { AdvisorChat } from "@/features/advisor/AdvisorChat";
import { VehiclePicker } from "@/features/advisor/VehiclePicker";
import { listFaultsForVehicle } from "@/features/faults/service";
import { FaultsPanel } from "@/features/faults/FaultsPanel";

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
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
          {t("pageTitle")}
        </h1>
        <p className="mt-2 text-muted">{t("pageSubtitle")}</p>
        <div className="mt-8 rounded-xl border border-dashed border-border px-6 py-10 text-center">
          <p className="text-sm text-muted">{t("noVehicles")}</p>
          <Link
            href="/app/vehicles/new"
            className="mt-4 inline-block rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            {t("addVehicle")}
          </Link>
        </div>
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
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("pageTitle")}
      </h1>
      <p className="mt-2 text-muted">{t("pageSubtitle")}</p>

      <div className="mt-6">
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
