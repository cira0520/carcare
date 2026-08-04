import { getTranslations } from "next-intl/server";
import { getSessionUser } from "@/lib/auth/session";
import { getDealerForUser } from "@/features/marketplace/dealer";
import { listSellerListings } from "@/features/marketplace/service";
import type { MarketplaceListing } from "@/lib/db/schema";
import { DealerForm } from "@/features/marketplace/DealerForm";

export default async function DealerPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("marketplace");
  const user = await getSessionUser();
  if (!user) return null;

  const dealer = await getDealerForUser(user.id);
  const listings = dealer
    ? (await listSellerListings(user.id)).filter(
        (l: MarketplaceListing) => l.dealerId === dealer.id,
      )
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">{t("dealer.title")}</h1>
        <p className="mt-2 text-muted">{t("dealer.subtitle")}</p>
      </div>

      {dealer ? (
        <div className="space-y-4">
          <div className="dash-card rounded-xl p-5">
            <p className="text-xl font-semibold">{dealer.companyName}</p>
            <p className="mt-1 text-sm text-muted">
              {dealer.city}
              {dealer.country ? `, ${dealer.country}` : ""}
              {dealer.verifiedBadge ? ` · ${t("badge.verifiedDealer")}` : ""}
            </p>
            <p className="mt-3 text-sm text-muted">
              {t("dealer.inventoryCount", { count: listings.length })}
            </p>
          </div>
        </div>
      ) : (
        <DealerForm locale={locale} />
      )}
    </div>
  );
}
