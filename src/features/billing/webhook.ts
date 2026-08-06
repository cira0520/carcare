import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { workshops } from "@/lib/db/schema/workshop";
import {
  parseLemonSubscription,
  type LemonJson,
} from "./lemon";
import { syncSubscriptionToUser, findUserIdByCustomerId } from "./sync";
import {
  findWorkshopIdByCustomerId,
  syncSubscriptionToWorkshop,
} from "@/features/workshop/billing/service";

type LemonWebhookPayload = {
  meta?: {
    event_name?: string;
    custom_data?: Record<string, string>;
  };
  data?: LemonJson;
};

function isB2bCustom(custom?: Record<string, string> | null): boolean {
  if (!custom) return false;
  return (
    custom.tenant === "b2b" ||
    Boolean(custom.workshop_id || custom.workshopId)
  );
}

export async function handleLemonWebhookEvent(
  payload: LemonWebhookPayload,
): Promise<void> {
  const eventName = payload.meta?.event_name || "";
  const custom = payload.meta?.custom_data || {};
  const data = payload.data;

  switch (eventName) {
    case "subscription_created":
    case "subscription_updated":
    case "subscription_resumed":
    case "subscription_unpaused":
    case "subscription_paused":
    case "subscription_cancelled":
    case "subscription_expired":
    case "subscription_payment_success":
    case "subscription_payment_recovered": {
      const subscription = parseLemonSubscription(data, custom);
      if (!subscription) break;

      const ended =
        eventName === "subscription_cancelled" ||
        eventName === "subscription_expired";
      const subForSync = ended
        ? { ...subscription, status: subscription.status || "cancelled" }
        : subscription;

      if (isB2bCustom(custom) || subscription.workshopId) {
        const workshopId =
          subscription.workshopId ||
          custom.workshop_id ||
          custom.workshopId ||
          null;
        if (subscription.customerId && workshopId) {
          const db = await getDb();
          await db
            .update(workshops)
            .set({
              stripeCustomerId: subscription.customerId,
              updatedAt: new Date(),
            })
            .where(eq(workshops.id, workshopId));
        }
        await syncSubscriptionToWorkshop({
          workshopId,
          customerId: subscription.customerId,
          subscription: ended ? null : subForSync,
        });
        break;
      }

      const userId =
        subscription.userId || custom.user_id || custom.userId || null;

      if (subscription.customerId && userId) {
        const db = await getDb();
        await db
          .update(users)
          .set({
            stripeCustomerId: subscription.customerId,
            updatedAt: new Date(),
          })
          .where(eq(users.id, userId));
      }

      await syncSubscriptionToUser({
        userId,
        customerId: subscription.customerId,
        subscription: ended
          ? { ...subscription, status: "cancelled" }
          : subForSync,
      });
      break;
    }
    case "subscription_payment_failed": {
      const subscription = parseLemonSubscription(data, custom);
      if (!subscription) break;
      if (isB2bCustom(custom) || subscription.workshopId) {
        const workshopId =
          subscription.workshopId ||
          (subscription.customerId
            ? await findWorkshopIdByCustomerId(subscription.customerId)
            : null);
        if (workshopId) {
          const db = await getDb();
          await db
            .update(workshops)
            .set({
              stripeSubscriptionStatus: "past_due",
              updatedAt: new Date(),
            })
            .where(eq(workshops.id, workshopId));
        }
        break;
      }
      const userId =
        subscription.userId ||
        (subscription.customerId
          ? await findUserIdByCustomerId(subscription.customerId)
          : null);
      if (!userId) break;
      const db = await getDb();
      await db
        .update(users)
        .set({
          stripeSubscriptionStatus: "past_due",
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
      break;
    }
    default:
      break;
  }
}
