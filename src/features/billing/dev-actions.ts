"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { isUserPlan, isStripeConfigured } from "@/features/billing/plans";

/** Dev-only plan switch when Stripe is not configured. */
export async function setDevPlanAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  if (
    process.env.NODE_ENV !== "development" ||
    (await isStripeConfigured())
  ) {
    redirect(`/${locale}/app/billing`);
  }

  const plan = String(formData.get("plan") || "");
  if (!isUserPlan(plan)) {
    redirect(`/${locale}/app/billing?error=invalid_plan`);
  }

  const db = await getDb();
  await db
    .update(users)
    .set({ plan, updatedAt: new Date() })
    .where(eq(users.id, user.id));

  redirect(`/${locale}/app/billing`);
}
