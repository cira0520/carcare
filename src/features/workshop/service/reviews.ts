import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopMedia,
  workshopReviews,
  type WorkshopReview,
} from "@/lib/db/schema/workshop";
import { writeAudit } from "./workshops";

export async function listPublishedReviews(
  workshopId: string,
): Promise<WorkshopReview[]> {
  const db = await getDb();
  return db
    .select()
    .from(workshopReviews)
    .where(
      and(
        eq(workshopReviews.workshopId, workshopId),
        eq(workshopReviews.published, true),
      ),
    )
    .orderBy(desc(workshopReviews.createdAt));
}

export async function listAllReviews(
  workshopId: string,
): Promise<WorkshopReview[]> {
  const db = await getDb();
  return db
    .select()
    .from(workshopReviews)
    .where(eq(workshopReviews.workshopId, workshopId))
    .orderBy(desc(workshopReviews.createdAt));
}

export async function createReview(
  workshopId: string,
  actorUserId: string,
  input: { authorName: string; rating: number; comment?: string | null },
): Promise<WorkshopReview> {
  const db = await getDb();
  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const rows = await db
    .insert(workshopReviews)
    .values({
      workshopId,
      authorName: input.authorName.trim(),
      rating,
      comment: input.comment?.trim() || null,
      published: true,
    })
    .returning();
  const row = rows[0];
  if (!row) throw new Error("CREATE_FAILED");
  await writeAudit({
    workshopId,
    actorUserId,
    action: "review.created",
    entityType: "review",
    entityId: row.id,
  });
  return row;
}

export async function listWorkshopPhotos(workshopId: string) {
  const db = await getDb();
  return db
    .select()
    .from(workshopMedia)
    .where(eq(workshopMedia.workshopId, workshopId))
    .orderBy(desc(workshopMedia.createdAt));
}
