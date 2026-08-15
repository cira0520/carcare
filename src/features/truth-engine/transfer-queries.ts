import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { passportTransfers } from "@/lib/db/schema";

export async function listPendingTransfersForVehicle(
  userId: string,
  vehicleId: string,
) {
  const db = await getDb();
  return db
    .select()
    .from(passportTransfers)
    .where(
      and(
        eq(passportTransfers.vehicleId, vehicleId),
        eq(passportTransfers.fromUserId, userId),
        eq(passportTransfers.status, "pending"),
      ),
    )
    .orderBy(desc(passportTransfers.createdAt))
    .limit(5);
}
