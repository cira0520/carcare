"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import {
  updateListingStatusAction,
  type MarketplaceActionState,
} from "@/features/marketplace/actions";

const initial: MarketplaceActionState = { ok: false };

export function ListingStatusActions({
  listingId,
  locale,
  status,
}: {
  listingId: string;
  locale: string;
  status: string;
}) {
  const t = useTranslations("marketplace");
  const [state, action, pending] = useActionState(
    updateListingStatusAction,
    initial,
  );

  if (!["published", "reserved", "draft"].includes(status)) {
    return null;
  }

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="listingId" value={listingId} />
      {status === "draft" ? (
        <button
          type="submit"
          name="status"
          value="published"
          disabled={pending}
          className="text-sm text-accent"
        >
          {t("seller.publish")}
        </button>
      ) : null}
      {status === "published" || status === "reserved" ? (
        <>
          <button
            type="submit"
            name="status"
            value="sold"
            disabled={pending}
            className="text-sm text-emerald-600"
          >
            {t("seller.markSold")}
          </button>
          <button
            type="submit"
            name="status"
            value="archived"
            disabled={pending}
            className="text-sm text-muted"
          >
            {t("seller.archive")}
          </button>
        </>
      ) : null}
      {state.error ? (
        <span className="text-xs text-rose-600">{t(`errors.${state.error}`)}</span>
      ) : null}
    </form>
  );
}
