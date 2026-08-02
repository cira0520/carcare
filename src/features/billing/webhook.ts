import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { workshops } from "@/lib/db/schema/workshop";
import { getStripe } from "./stripe";
import {
  findUserIdByCustomerId,
  syncSubscriptionToUser,
} from "./sync";
import {
  findWorkshopIdByCustomerId,
  syncSubscriptionToWorkshop,
} from "@/features/workshop/billing/service";

function isB2bEvent(meta?: Stripe.Metadata | null): boolean {
  return meta?.tenant === "b2b" || Boolean(meta?.workshopId);
}

export async function handleStripeWebhookEvent(
  event: Stripe.Event,
): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode !== "subscription") break;
      const subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;
      if (!subscriptionId) break;

      const stripe = await getStripe();
      const subscription =
        await stripe.subscriptions.retrieve(subscriptionId);
      const customerId =
        typeof session.customer === "string"
          ? session.customer
          : session.customer?.id;

      if (
        isB2bEvent(session.metadata) ||
        isB2bEvent(subscription.metadata)
      ) {
        const workshopId =
          session.metadata?.workshopId ||
          subscription.metadata?.workshopId ||
          session.client_reference_id ||
          null;
        if (customerId && workshopId) {
          const db = await getDb();
          await db
            .update(workshops)
            .set({
              stripeCustomerId: customerId,
              updatedAt: new Date(),
            })
            .where(eq(workshops.id, workshopId));
        }
        await syncSubscriptionToWorkshop({
          workshopId,
          customerId,
          subscription,
        });
        break;
      }

      const userId =
        session.client_reference_id ||
        session.metadata?.userId ||
        subscription.metadata?.userId ||
        null;

      if (customerId && userId) {
        const db = await getDb();
        await db
          .update(users)
          .set({
            stripeCustomerId: customerId,
            updatedAt: new Date(),
          })
          .where(eq(users.id, userId));
      }

      await syncSubscriptionToUser({
        userId,
        customerId,
        subscription,
      });
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId =
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer?.id;
      const subOrNull =
        event.type === "customer.subscription.deleted" ? null : subscription;

      if (isB2bEvent(subscription.metadata)) {
        await syncSubscriptionToWorkshop({
          workshopId: subscription.metadata?.workshopId,
          customerId,
          subscription: subOrNull,
        });
        break;
      }

      const handled = await syncSubscriptionToWorkshop({
        workshopId: null,
        customerId,
        subscription: subOrNull,
      });
      if (handled) break;

      await syncSubscriptionToUser({
        userId: subscription.metadata?.userId,
        customerId,
        subscription: subOrNull,
      });
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId =
        typeof invoice.customer === "string"
          ? invoice.customer
          : invoice.customer?.id;
      if (!customerId) break;

      const workshopId = await findWorkshopIdByCustomerId(customerId);
      if (workshopId) {
        const db = await getDb();
        await db
          .update(workshops)
          .set({
            stripeSubscriptionStatus: "past_due",
            updatedAt: new Date(),
          })
          .where(eq(workshops.id, workshopId));
        break;
      }

      const userId = await findUserIdByCustomerId(customerId);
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
