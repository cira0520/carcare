import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import { getTierEligibilityPreview } from "@/features/marketplace/service";
import { normalizeListingTrustTier } from "@/features/marketplace/tiers";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const url = new URL(request.url);
  const vehicleId = url.searchParams.get("vehicleId") || "";
  if (!vehicleId) return jsonError("vehicleId_required", 400, "vehicleId required");

  try {
    const data = await getTierEligibilityPreview(
      user.id,
      vehicleId,
      normalizeListingTrustTier(url.searchParams.get("tier")),
      {
        locale: url.searchParams.get("locale") || user.locale || "en",
        diagnosticsCaptured: url.searchParams.get("diagnostics") === "1",
      },
    );
    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "server_error";
    if (message === "VEHICLE_NOT_FOUND") {
      return jsonError("not_found", 404, "Vehicle not found");
    }
    return jsonError("server_error", 500, "Failed to evaluate eligibility");
  }
}
