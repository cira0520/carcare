import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopMessageAttempts,
  workshopMessages,
  type CommChannel,
  type CommTriggerKey,
  type WorkshopMessage,
} from "@/lib/db/schema/communications";
import { workshops, workshopVehicles } from "@/lib/db/schema/workshop";
import { writeAudit } from "@/features/workshop/service/workshops";
import { getChannelProvider } from "./channels/registry";
import {
  getChannelPriority,
  getOrCreateCommSettings,
  isWithinQuietHours,
} from "./service/settings";
import {
  getCustomerForComm,
  resolveRecipientAddress,
} from "./service/messages";
import { parseChannelList, renderTemplate, type TemplateVars } from "./templates/render";
import { findTemplateForTrigger } from "./service/templates";

export type SendMessageInput = {
  workshopId: string;
  customerId: string;
  actorUserId?: string | null;
  vehicleId?: string | null;
  workOrderId?: string | null;
  templateId?: string | null;
  triggerKey?: CommTriggerKey | string | null;
  subject?: string | null;
  body: string;
  /** Force a single channel; otherwise use preference + fallback chain */
  channel?: CommChannel | "auto";
  scheduledAt?: Date | null;
  isMarketing?: boolean;
  locale?: string | null;
  batchId?: string | null;
  vars?: TemplateVars;
};

async function buildVars(
  workshopId: string,
  customerId: string,
  vehicleId: string | null | undefined,
  extra?: TemplateVars,
): Promise<TemplateVars> {
  const db = await getDb();
  const customer = await getCustomerForComm(workshopId, customerId);
  const workshopRows = await db
    .select()
    .from(workshops)
    .where(eq(workshops.id, workshopId))
    .limit(1);
  const workshop = workshopRows[0];

  let vehicle: typeof workshopVehicles.$inferSelect | null = null;
  if (vehicleId) {
    const vRows = await db
      .select()
      .from(workshopVehicles)
      .where(eq(workshopVehicles.id, vehicleId))
      .limit(1);
    vehicle = vRows[0] ?? null;
  }

  const address = [workshop?.address, workshop?.city, workshop?.country]
    .filter(Boolean)
    .join(", ");

  return {
    ime: customer?.firstName || "",
    prezime: customer?.lastName || "",
    marka: vehicle?.make || "",
    model: vehicle?.model || "",
    godina: vehicle?.year || "",
    registracija: vehicle?.plate || "",
    vin: vehicle?.vin || "",
    datum: new Date().toISOString().slice(0, 10),
    termin: "",
    naziv_servisa: workshop?.name || "",
    telefon_servisa: workshop?.phone || "",
    email_servisa: workshop?.email || "",
    adresa_servisa: address,
    ...extra,
  };
}

function allowedChannelsForCustomer(customer: {
  allowedChannelsJson: string | null;
  preferredChannel: string | null;
}): CommChannel[] {
  return parseChannelList(customer.allowedChannelsJson);
}

/**
 * Communication Hub — single entry point for outbound workshop messages.
 * Tries preferred/requested channel, then falls back down the priority list.
 */
export async function sendViaHub(
  input: SendMessageInput,
): Promise<WorkshopMessage> {
  const customer = await getCustomerForComm(input.workshopId, input.customerId);
  if (!customer) throw new Error("CUSTOMER_NOT_FOUND");

  if (input.isMarketing) {
    if (customer.unsubscribedAt || !customer.marketingConsent) {
      throw new Error("MARKETING_CONSENT_REQUIRED");
    }
  } else if (!customer.transactionalConsent) {
    throw new Error("TRANSACTIONAL_CONSENT_REQUIRED");
  }

  const settings = await getOrCreateCommSettings(input.workshopId);
  const vars = await buildVars(
    input.workshopId,
    input.customerId,
    input.vehicleId,
    input.vars,
  );
  const body = renderTemplate(input.body, vars);
  const subject = input.subject
    ? renderTemplate(input.subject, vars)
    : null;
  const signature = settings.signature?.trim();
  const finalBody =
    signature && !body.includes(signature) ? `${body}\n\n${signature}` : body;

  const scheduledAt = input.scheduledAt ?? null;
  const deferForQuiet =
    !scheduledAt && isWithinQuietHours(settings) ? true : false;

  const db = await getDb();
  const messageId = randomUUID();
  const requested =
    input.channel && input.channel !== "auto"
      ? input.channel
      : ((customer.preferredChannel as CommChannel) ||
          (settings.defaultChannel as CommChannel) ||
          "whatsapp");

  const initialStatus =
    scheduledAt || deferForQuiet ? "scheduled" : "pending";
  const effectiveSchedule =
    scheduledAt ||
    (deferForQuiet
      ? (() => {
          const d = new Date();
          d.setHours(d.getHours() + 1);
          return d;
        })()
      : null);

  const inserted = await db
    .insert(workshopMessages)
    .values({
      id: messageId,
      workshopId: input.workshopId,
      customerId: input.customerId,
      vehicleId: input.vehicleId || null,
      workOrderId: input.workOrderId || null,
      templateId: input.templateId || null,
      triggerKey: input.triggerKey || null,
      direction: "outbound",
      channel: requested,
      requestedChannel: requested,
      toAddress: null,
      subject,
      body: finalBody,
      locale: input.locale || customer.locale || "sr",
      status: initialStatus,
      scheduledAt: effectiveSchedule,
      actorUserId: input.actorUserId || null,
      batchId: input.batchId || null,
      isMarketing: input.isMarketing || false,
    })
    .returning();

  const message = inserted[0]!;

  await writeAudit({
    workshopId: input.workshopId,
    actorUserId: input.actorUserId,
    action: "comm.message.created",
    entityType: "message",
    entityId: message.id,
    meta: {
      channel: requested,
      triggerKey: input.triggerKey,
      status: initialStatus,
    },
  });

  if (initialStatus === "scheduled") {
    return message;
  }

  return dispatchMessage(message.workshopId, message.id);
}

/**
 * Dispatch a queued/scheduled/failed message.
 * Always requires workshopId — never dispatch by message id alone (IDOR guard).
 */
export async function dispatchMessage(
  workshopId: string,
  messageId: string,
): Promise<WorkshopMessage> {
  if (!workshopId?.trim() || !messageId?.trim()) {
    throw new Error("MESSAGE_NOT_FOUND");
  }

  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopMessages)
    .where(
      and(
        eq(workshopMessages.id, messageId),
        eq(workshopMessages.workshopId, workshopId),
      ),
    )
    .limit(1);
  const message = rows[0];
  if (!message) throw new Error("MESSAGE_NOT_FOUND");
  // Defense in depth if a future query omits workshop filter.
  if (message.workshopId !== workshopId) {
    throw new Error("MESSAGE_NOT_FOUND");
  }
  if (message.status === "sent" || message.status === "delivered") {
    return message;
  }

  const customer = message.customerId
    ? await getCustomerForComm(message.workshopId, message.customerId)
    : null;
  if (!customer) {
    await db
      .update(workshopMessages)
      .set({
        status: "failed",
        error: "customer_missing",
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(workshopMessages.id, messageId),
          eq(workshopMessages.workshopId, workshopId),
        ),
      );
    throw new Error("CUSTOMER_NOT_FOUND");
  }

  const settings = await getOrCreateCommSettings(message.workshopId);
  const priority = getChannelPriority(settings);
  const allowed = allowedChannelsForCustomer(customer);

  const preferred = (message.requestedChannel ||
    message.channel) as CommChannel;
  const chain: CommChannel[] = [];
  if (allowed.includes(preferred)) chain.push(preferred);
  for (const c of priority) {
    if (allowed.includes(c) && !chain.includes(c)) chain.push(c);
  }

  await db
    .update(workshopMessages)
    .set({ status: "sending", updatedAt: new Date() })
    .where(
      and(
        eq(workshopMessages.id, messageId),
        eq(workshopMessages.workshopId, workshopId),
      ),
    );

  let lastError = "no_channel";
  for (const channel of chain) {
    const to = resolveRecipientAddress(customer, channel);
    if (!to) {
      await db.insert(workshopMessageAttempts).values({
        messageId,
        channel,
        status: "failed",
        error: "missing_address",
        provider: getChannelProvider(channel)?.providerId || null,
      });
      lastError = `${channel}:missing_address`;
      continue;
    }

    const provider = getChannelProvider(channel);
    if (!provider) {
      lastError = `${channel}:no_provider`;
      continue;
    }

    const result = await provider.send({
      to,
      subject: message.subject,
      body: message.body,
    });

    await db.insert(workshopMessageAttempts).values({
      messageId,
      channel,
      status: result.ok ? "sent" : "failed",
      error: result.ok ? null : result.error,
      provider: result.provider,
      providerMessageId: result.ok ? result.providerMessageId || null : null,
    });

    if (result.ok) {
      const updated = await db
        .update(workshopMessages)
        .set({
          channel,
          toAddress: to,
          status: "sent",
          provider: result.provider,
          providerMessageId: result.providerMessageId || null,
          sentAt: new Date(),
          error: null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(workshopMessages.id, messageId),
            eq(workshopMessages.workshopId, workshopId),
          ),
        )
        .returning();

      await writeAudit({
        workshopId: message.workshopId,
        actorUserId: message.actorUserId,
        action: "comm.message.sent",
        entityType: "message",
        entityId: messageId,
        meta: { channel, provider: result.provider },
      });

      return updated[0]!;
    }

    lastError = `${channel}:${result.error}`;
  }

  const failed = await db
    .update(workshopMessages)
    .set({
      status: "failed",
      error: lastError,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workshopMessages.id, messageId),
        eq(workshopMessages.workshopId, workshopId),
      ),
    )
    .returning();

  await writeAudit({
    workshopId: message.workshopId,
    actorUserId: message.actorUserId,
    action: "comm.message.failed",
    entityType: "message",
    entityId: messageId,
    meta: { error: lastError },
  });

  return failed[0]!;
}

export async function sendBatchViaHub(
  inputs: Omit<SendMessageInput, "batchId">[],
): Promise<{ batchId: string; messages: WorkshopMessage[] }> {
  const batchId = randomUUID();
  const messages: WorkshopMessage[] = [];
  for (const input of inputs) {
    const msg = await sendViaHub({ ...input, batchId });
    messages.push(msg);
  }
  return { batchId, messages };
}

export async function sendTriggerNotification(input: {
  workshopId: string;
  customerId: string;
  triggerKey: CommTriggerKey | string;
  actorUserId?: string | null;
  vehicleId?: string | null;
  workOrderId?: string | null;
  vars?: TemplateVars;
}): Promise<WorkshopMessage | null> {
  const { isTriggerEnabled } = await import("./service/settings");
  const settings = await getOrCreateCommSettings(input.workshopId);
  if (!isTriggerEnabled(settings, input.triggerKey)) {
    return null;
  }

  const customer = await getCustomerForComm(
    input.workshopId,
    input.customerId,
  );
  const template = await findTemplateForTrigger(
    input.workshopId,
    input.triggerKey,
    customer?.locale || undefined,
  );

  const body =
    template?.body ||
    `Obaveštenje: ${input.triggerKey}\n\n{{naziv_servisa}}`;
  const subject = template?.subject || null;

  return sendViaHub({
    workshopId: input.workshopId,
    customerId: input.customerId,
    actorUserId: input.actorUserId,
    vehicleId: input.vehicleId,
    workOrderId: input.workOrderId,
    templateId: template?.id,
    triggerKey: input.triggerKey,
    subject,
    body,
    channel: "auto",
    vars: input.vars,
  });
}

/** Process due scheduled messages (call from cron later). */
export async function processDueScheduledMessages(
  workshopId?: string,
  limit = 50,
): Promise<number> {
  const db = await getDb();
  const now = new Date();
  const { and, lte, eq: eqOp } = await import("drizzle-orm");
  const conditions = [
    eqOp(workshopMessages.status, "scheduled"),
    lte(workshopMessages.scheduledAt, now),
  ];
  if (workshopId) {
    conditions.push(eqOp(workshopMessages.workshopId, workshopId));
  }
  const due = await db
    .select()
    .from(workshopMessages)
    .where(and(...conditions))
    .limit(limit);

  let n = 0;
  for (const msg of due as WorkshopMessage[]) {
    // Always bind dispatch to the message's own workshop (never id-only).
    await dispatchMessage(msg.workshopId, msg.id);
    n += 1;
  }
  return n;
}
