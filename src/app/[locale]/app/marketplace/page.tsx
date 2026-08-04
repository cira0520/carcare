import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listSellerListings } from "@/features/marketplace/service";
import { getDealerForUser } from "@/features/marketplace/dealer";
import { getUserPlanRow } from "@/features/billing/entitlements";
import type { MarketplaceListing } from "@/lib/db/schema";
import { TrustTierBadge } from "@/features/marketplace/TrustTierBadge";
import { tierLabel } from "@/features/marketplace/tiers";
import { ListingStatusActions } from "@/features/marketplace/ListingStatusActions";
import {
  countUnreadMessages,
  listInboxForUser,
} from "@/features/marketplace/messages";

export default async function SellerMarketplacePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("marketplace");
  const user = await getSessionUser();
  if (!user) return null;

  const [listings, dealer, planRow, inbox, unread] = await Promise.all([
    listSellerListings(user.id),
    getDealerForUser(user.id),
    getUserPlanRow(user.id),
    listInboxForUser(user.id),
    countUnreadMessages(user.id),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-accent uppercase">
            {t("seller.eyebrow")}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-foreground">
            {t("seller.title")}
          </h1>
          <p className="mt-2 max-w-xl text-muted">{t("seller.subtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/app/marketplace/new" className="btn-primary">
            {t("seller.create")}
          </Link>
          <Link
            href="/marketplace"
            className="rounded-xl border border-border px-4 py-2 text-sm"
          >
            {t("seller.browse")}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="dash-card rounded-xl p-4">
          <p className="text-xs text-muted">{t("seller.plan")}</p>
          <p className="mt-1 text-lg font-semibold capitalize">{planRow.plan}</p>
          <p className="mt-1 text-sm text-muted">
            {t("seller.listingQuota", {
              used: listings.filter((l: MarketplaceListing) =>
                ["published", "reserved"].includes(l.status),
              ).length,
              max: planRow.entitlements.maxListings,
            })}
          </p>
        </div>
        <div className="dash-card rounded-xl p-4">
          <p className="text-xs text-muted">{t("seller.maxTier")}</p>
          <p className="mt-1 text-lg font-semibold">
            {tierLabel(planRow.entitlements.marketplaceMaxTrustTier, locale)}
          </p>
          <p className="mt-1 text-sm text-muted">{t("seller.tiersHint")}</p>
        </div>
        <div className="dash-card rounded-xl p-4">
          <p className="text-xs text-muted">{t("seller.dealer")}</p>
          <p className="mt-1 text-lg font-semibold">
            {dealer ? dealer.companyName : t("seller.noDealer")}
          </p>
          <Link
            href="/app/marketplace/dealer"
            className="mt-2 inline-block text-sm text-accent"
          >
            {dealer ? t("seller.manageDealer") : t("seller.startDealer")}
          </Link>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t("seller.inbox")}</h2>
          {unread > 0 ? (
            <span className="text-sm text-accent">
              {t("seller.unread", { count: unread })}
            </span>
          ) : null}
        </div>
        {inbox.length === 0 ? (
          <p className="text-muted">{t("seller.inboxEmpty")}</p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {inbox.slice(0, 12).map(
              (m: {
                id: string;
                body: string;
                createdAt: Date;
                readAt: Date | null;
                toUserId: string;
                listingSlug: string;
                listingTitle: string;
              }) => (
              <li key={m.id} className="px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/marketplace/${m.listingSlug}`}
                    className="font-medium text-foreground hover:text-accent"
                  >
                    {m.listingTitle}
                  </Link>
                  <span className="text-xs text-muted">
                    {String(m.createdAt).slice(0, 16)}
                    {!m.readAt && m.toUserId === user.id ? " · ●" : ""}
                  </span>
                </div>
                <p className="mt-1 text-muted line-clamp-2">{m.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">{t("seller.myListings")}</h2>
        {listings.length === 0 ? (
          <p className="text-muted">{t("seller.empty")}</p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {listings.map((l: MarketplaceListing) => (
              <li
                key={l.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-foreground">{l.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                    <TrustTierBadge tier={l.trustTier} locale={locale} />
                    <span>
                      {l.status} ·{" "}
                      {Number(l.priceAmount).toLocaleString(locale)}{" "}
                      {l.currency}
                      {l.vehicleScore != null
                        ? ` · ${l.vehicleScore}/100`
                        : ""}
                    </span>
                  </p>
                  <div className="mt-2">
                    <ListingStatusActions
                      listingId={l.id}
                      locale={locale}
                      status={l.status}
                    />
                  </div>
                </div>
                {l.status !== "draft" && l.status !== "archived" ? (
                  <Link
                    href={`/marketplace/${l.slug}`}
                    className="text-sm text-accent"
                  >
                    {t("seller.view")}
                  </Link>
                ) : (
                  <span className="text-sm text-muted">{l.slug}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
