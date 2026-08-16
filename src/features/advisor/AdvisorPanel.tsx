import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getAdvisorPanelData } from "./service";
import { AdvisorChat } from "./AdvisorChat";

type AdvisorPanelProps = {
  userId: string;
  vehicleId: string;
  locale: string;
  vehicleLabel?: string;
};

export async function AdvisorPanel({
  userId,
  vehicleId,
  locale,
  vehicleLabel,
}: AdvisorPanelProps) {
  const t = await getTranslations("advisor");
  let data: Awaited<ReturnType<typeof getAdvisorPanelData>> = null;
  try {
    data = await getAdvisorPanelData(userId, vehicleId);
  } catch (error) {
    console.error("advisor panel failed", error);
    return null;
  }
  if (!data) return null;

  return (
    <section className="mt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
          {vehicleLabel ? (
            <p className="mt-2 text-xs font-medium text-accent/90">
              {t("usingVehicle", { vehicle: vehicleLabel })}
            </p>
          ) : null}
        </div>
        <Link
          href={`/app/assistant?vehicle=${vehicleId}`}
          className="rounded border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-steel/40"
        >
          {t("openFull")}
        </Link>
      </div>
      <AdvisorChat
        vehicleId={vehicleId}
        locale={locale}
        initialMessages={data.messages}
        initialQuota={data.quota}
        vehicleLabel={vehicleLabel}
      />
    </section>
  );
}
