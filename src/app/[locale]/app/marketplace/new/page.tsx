import { getTranslations } from "next-intl/server";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { getSessionUser } from "@/lib/auth/session";
import { getDealerForUser } from "@/features/marketplace/dealer";
import { CreateListingForm } from "@/features/marketplace/CreateListingForm";
import { getUserPlanRow } from "@/features/billing/entitlements";
import { allowedTrustTiers } from "@/features/marketplace/tiers";

export default async function NewListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ vehicleId?: string }>;
}) {
  const { locale } = await params;
  const { vehicleId: defaultVehicleId } = await searchParams;
  const t = await getTranslations("marketplace");
  const user = await getSessionUser();
  if (!user) return null;

  const [vehicles, dealer, planRow] = await Promise.all([
    listVehiclesForUser(user.id),
    getDealerForUser(user.id),
    getUserPlanRow(user.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t("form.title")}</h1>
        <p className="mt-2 text-muted">{t("form.subtitle")}</p>
      </div>
      <CreateListingForm
        locale={locale}
        dealerId={dealer?.id}
        defaultVehicleId={defaultVehicleId}
        allowedTiers={allowedTrustTiers(
          planRow.entitlements.marketplaceMaxTrustTier,
        )}
        vehicles={vehicles.map((v) => ({
          id: v.id,
          label: `${v.make} ${v.model} (${v.year}) · ${v.currentKm} km`,
        }))}
      />
    </div>
  );
}
