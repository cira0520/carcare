"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  createListingFromVehicle,
  TierRequirementsError,
  updateListingStatus,
} from "@/features/marketplace/service";
import { createDealerAccount } from "@/features/marketplace/dealer";
import { normalizeListingTrustTier } from "@/features/marketplace/tiers";
import type { ListingStatus } from "@/lib/db/schema/marketplace";
import { LISTING_STATUSES } from "@/lib/db/schema/marketplace";

export type MarketplaceActionState = {
  ok: boolean;
  error?: string;
  slug?: string;
  missing?: string[];
};

export async function createListingAction(
  _prev: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const vehicleId = String(formData.get("vehicleId") || "");
  const priceAmount = String(formData.get("priceAmount") || "");
  const locale = String(formData.get("locale") || "en");
  const publish = formData.get("publish") === "on" || formData.get("publish") === "1";
  const trustTier = normalizeListingTrustTier(formData.get("trustTier"));

  if (!vehicleId || !priceAmount) {
    return { ok: false, error: "validation" };
  }

  try {
    const result = await createListingFromVehicle(
      user.id,
      user.name || user.email,
      {
        vehicleId,
        priceAmount,
        currency: String(formData.get("currency") || "EUR"),
        locationCity: String(formData.get("locationCity") || "") || undefined,
        locationCountry:
          String(formData.get("locationCountry") || "") || undefined,
        description: String(formData.get("description") || "") || undefined,
        publish,
        trustTier,
        diagnosticsCaptured:
          formData.get("diagnosticsCaptured") === "on" ||
          formData.get("diagnosticsCaptured") === "1",
        ownersCount: Number(formData.get("ownersCount") || 1) || 1,
        accidentReported: formData.get("accidentReported") === "on",
        locale,
        dealerId: String(formData.get("dealerId") || "") || undefined,
      },
    );
    revalidatePath(`/${locale}/marketplace`);
    revalidatePath(`/${locale}/app/marketplace`);
    if (publish) {
      redirect(`/${locale}/marketplace/${result.listing.slug}`);
    }
    return { ok: true, slug: result.listing.slug };
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      String((err as { digest?: string }).digest || "").startsWith("NEXT_REDIRECT")
    ) {
      throw err;
    }
    if (err instanceof TierRequirementsError) {
      return { ok: false, error: "tier", missing: err.missing };
    }
    const msg = err instanceof Error ? err.message : "server";
    if (msg === "PLAN_LIMIT_LISTINGS") return { ok: false, error: "limit" };
    if (msg === "PLAN_TIER_LOCKED") return { ok: false, error: "tierLocked" };
    if (msg === "DEALER_FORBIDDEN") return { ok: false, error: "dealerForbidden" };
    if (msg === "VEHICLE_NOT_FOUND") return { ok: false, error: "vehicle" };
    if (msg === "TIER_REQUIREMENTS") {
      return { ok: false, error: "tier" };
    }
    console.error(err);
    return { ok: false, error: "server" };
  }
}

export async function updateListingStatusAction(
  _prev: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const listingId = String(formData.get("listingId") || "");
  const statusRaw = String(formData.get("status") || "");
  if (!listingId || !(LISTING_STATUSES as readonly string[]).includes(statusRaw)) {
    return { ok: false, error: "validation" };
  }
  try {
    await updateListingStatus(user.id, listingId, statusRaw as ListingStatus);
    revalidatePath(`/${locale}/app/marketplace`);
    revalidatePath(`/${locale}/marketplace`);
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "server";
    if (msg === "LISTING_NOT_FOUND") return { ok: false, error: "listing" };
    if (msg === "STATUS_INVALID") return { ok: false, error: "validation" };
    console.error(err);
    return { ok: false, error: "server" };
  }
}

export async function createDealerAction(
  _prev: MarketplaceActionState,
  formData: FormData,
): Promise<MarketplaceActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const companyName = String(formData.get("companyName") || "").trim();
  if (!companyName) return { ok: false, error: "validation" };
  try {
    await createDealerAccount(user.id, {
      companyName,
      city: String(formData.get("city") || "") || undefined,
      country: String(formData.get("country") || "") || undefined,
      phone: String(formData.get("phone") || "") || undefined,
    });
    revalidatePath(`/${locale}/app/marketplace/dealer`);
    redirect(`/${locale}/app/marketplace/dealer`);
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      String((err as { digest?: string }).digest || "").startsWith("NEXT_REDIRECT")
    ) {
      throw err;
    }
    console.error(err);
    return { ok: false, error: "server" };
  }
}
