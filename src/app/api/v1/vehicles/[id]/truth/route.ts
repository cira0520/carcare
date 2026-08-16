import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import {
  getVehicleTruthForUser,
  refreshVehicleTruthCache,
  buildAiTruthContext,
} from "@/features/truth-engine";
import { getVehicleForUser } from "@/features/vehicles/service";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") || "en";
  const refresh = url.searchParams.get("refresh") === "1";
  const ai = url.searchParams.get("ai") === "1";

  // Authorize ownership before any cache refresh / DB writes.
  const owned = await getVehicleForUser(auth.user.id, id);
  if (!owned) return jsonError("not_found", 404, "Vehicle not found");

  if (refresh) {
    await refreshVehicleTruthCache(id, locale);
  }

  const snap = await getVehicleTruthForUser(auth.user.id, id, locale);
  if (!snap) return jsonError("not_found", 404, "Vehicle not found");

  return NextResponse.json({
    vehicleId: snap.vehicleId,
    integrity: snap.integrity,
    health: snap.health,
    mileage: {
      score: snap.mileage.score,
      trustedCurrent: snap.mileage.trustedCurrent,
      decreases: snap.mileage.decreases,
      confirmedBySources: snap.mileage.confirmedBySources,
      reasons: snap.mileage.reasons,
    },
    whatWeKnow: snap.whatWeKnow,
    missing: snap.missing,
    conflicts: snap.conflicts,
    purchase: snap.purchase,
    carcareVerified: snap.carcareVerified,
    timeline: snap.timeline.slice(0, 50),
    ...(ai ? { aiContext: buildAiTruthContext(snap) } : {}),
  });
}
