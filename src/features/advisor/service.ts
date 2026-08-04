import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/db/client";
import {
  aiConversations,
  aiMessages,
  aiUsageMonths,
  users,
  type AiMessage,
  type UserPlan,
} from "@/lib/db/schema";
import { getVehicleForUser } from "@/features/vehicles/service";
import {
  buildAdvisorContext,
  buildDtcReferenceForQuestion,
  buildSystemPrompt,
} from "./context";
import {
  buildInstantDtcAnswer,
  isDtcFocusedQuestion,
} from "./dtc-knowledge";
import { currentYearMonth } from "./limits";
import { resolveUserPlanEntitlements } from "@/features/billing/plan-catalog";
import { effectiveUserPlan } from "@/features/billing/plan-membership";
import { rateLimit } from "@/lib/security/rate-limit";

const ADVISOR_BURST_PER_MINUTE = 8;
import {
  chatCompletion,
  OpenAiConfigError,
  OpenAiRequestError,
  type ChatMessage,
} from "./openai";
import { isLocalAiEndpoint, resolveAiConfig } from "./ai-config";
import { callAiChat, mintAiServiceToken } from "./ai-service-client";

export type AdvisorMessageView = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type AdvisorQuota = {
  plan: UserPlan;
  used: number;
  limit: number;
  remaining: number;
  advanced: boolean;
  historyLimit: number | null;
};

export type AdvisorPanelData = {
  messages: AdvisorMessageView[];
  quota: AdvisorQuota;
};

function toView(m: AiMessage): AdvisorMessageView {
  return {
    id: m.id,
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
    createdAt:
      m.createdAt instanceof Date
        ? m.createdAt.toISOString()
        : String(m.createdAt),
  };
}

export async function getUserPlan(userId: string): Promise<UserPlan> {
  const db = await getDb();
  const rows = await db
    .select({
      plan: users.plan,
      planExpiresAt: users.planExpiresAt,
      planSource: users.planSource,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return effectiveUserPlan(
    rows[0] ?? { plan: "free", planExpiresAt: null, planSource: null },
  );
}

export async function getMonthlyUsage(
  userId: string,
  yearMonth = currentYearMonth(),
): Promise<number> {
  const db = await getDb();
  const rows = await db
    .select({ usedCount: aiUsageMonths.usedCount })
    .from(aiUsageMonths)
    .where(
      and(
        eq(aiUsageMonths.userId, userId),
        eq(aiUsageMonths.yearMonth, yearMonth),
      ),
    )
    .limit(1);
  return rows[0]?.usedCount ?? 0;
}

export async function getAdvisorQuota(userId: string): Promise<AdvisorQuota> {
  const plan = await getUserPlan(userId);
  const entitlements = await resolveUserPlanEntitlements(plan);
  const used = await getMonthlyUsage(userId);
  const remaining = Math.max(0, entitlements.aiMonthly - used);
  return {
    plan,
    used,
    limit: entitlements.aiMonthly,
    remaining,
    advanced: entitlements.aiAdvanced,
    historyLimit: entitlements.aiHistory,
  };
}

async function getOrCreateConversation(userId: string, vehicleId: string) {
  const db = await getDb();
  const existing = await db
    .select()
    .from(aiConversations)
    .where(
      and(
        eq(aiConversations.userId, userId),
        eq(aiConversations.vehicleId, vehicleId),
      ),
    )
    .limit(1);

  if (existing[0]) return existing[0];

  const id = randomUUID();
  await db.insert(aiConversations).values({
    id,
    userId,
    vehicleId,
  });

  const rows = await db
    .select()
    .from(aiConversations)
    .where(eq(aiConversations.id, id))
    .limit(1);
  return rows[0];
}

async function listMessages(conversationId: string): Promise<AiMessage[]> {
  const db = await getDb();
  return db
    .select()
    .from(aiMessages)
    .where(eq(aiMessages.conversationId, conversationId))
    .orderBy(asc(aiMessages.createdAt));
}

async function trimConversationHistory(
  conversationId: string,
  keep: number,
): Promise<void> {
  const db = await getDb();
  const all = await listMessages(conversationId);
  if (all.length <= keep) return;
  const toDelete = all.slice(0, all.length - keep).map((m) => m.id);
  if (toDelete.length === 0) return;
  await db.delete(aiMessages).where(inArray(aiMessages.id, toDelete));
}

async function incrementUsage(userId: string): Promise<number> {
  const db = await getDb();
  const yearMonth = currentYearMonth();
  const id = randomUUID();

  await db
    .insert(aiUsageMonths)
    .values({
      id,
      userId,
      yearMonth,
      usedCount: 1,
    })
    .onConflictDoUpdate({
      target: [aiUsageMonths.userId, aiUsageMonths.yearMonth],
      set: {
        usedCount: sql`${aiUsageMonths.usedCount} + 1`,
        updatedAt: new Date(),
      },
    });

  return getMonthlyUsage(userId, yearMonth);
}

export async function getAdvisorPanelData(
  userId: string,
  vehicleId: string,
): Promise<AdvisorPanelData | null> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;

  const quota = await getAdvisorQuota(userId);
  const conversation = await getOrCreateConversation(userId, vehicleId);
  let messages = await listMessages(conversation.id);

  if (quota.historyLimit != null && messages.length > quota.historyLimit) {
    await trimConversationHistory(conversation.id, quota.historyLimit);
    messages = await listMessages(conversation.id);
  }

  return {
    messages: messages.map(toView),
    quota,
  };
}

export type AskAdvisorResult =
  | {
      ok: true;
      answer: string;
      messages: AdvisorMessageView[];
      quota: AdvisorQuota;
    }
  | {
      ok: false;
      error:
        | "unauthorized"
        | "vehicle_not_found"
        | "validation"
        | "limit"
        | "rate_limited"
        | "no_api_key"
        | "openai"
        | "server";
      quota?: AdvisorQuota;
      messages?: AdvisorMessageView[];
    };

export async function askAdvisor(
  userId: string,
  vehicleId: string,
  question: string,
  locale: string,
): Promise<AskAdvisorResult> {
  const trimmed = question.trim();
  if (!trimmed || trimmed.length > 2000) {
    return { ok: false, error: "validation" };
  }

  // Monthly quota alone still allows a burst that runs up provider cost.
  if (!rateLimit(`advisor:${userId}`, ADVISOR_BURST_PER_MINUTE, 60_000).ok) {
    return { ok: false, error: "rate_limited" };
  }

  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) {
    return { ok: false, error: "vehicle_not_found" };
  }

  const quota = await getAdvisorQuota(userId);
  if (quota.remaining <= 0) {
    const data = await getAdvisorPanelData(userId, vehicleId);
    return {
      ok: false,
      error: "limit",
      quota,
      messages: data?.messages,
    };
  }

  try {
    const conversation = await getOrCreateConversation(userId, vehicleId);

    // Fast path: DTC analysis answered instantly from local knowledge (no LLM wait).
    if (isDtcFocusedQuestion(trimmed)) {
      const instant = buildInstantDtcAnswer(trimmed, vehicle, locale);
      if (instant) {
        const db = await getDb();
        await db.insert(aiMessages).values([
          {
            id: randomUUID(),
            conversationId: conversation.id,
            role: "user",
            content: trimmed,
          },
          {
            id: randomUUID(),
            conversationId: conversation.id,
            role: "assistant",
            content: instant,
          },
        ]);
        await db
          .update(aiConversations)
          .set({ updatedAt: new Date() })
          .where(eq(aiConversations.id, conversation.id));

        const used = await incrementUsage(userId);
        const entitlements = await resolveUserPlanEntitlements(quota.plan);
        if (entitlements.aiHistory != null) {
          await trimConversationHistory(conversation.id, entitlements.aiHistory);
        }

        const messages = (await listMessages(conversation.id)).map(toView);
        const nextQuota: AdvisorQuota = {
          ...quota,
          used,
          remaining: Math.max(0, entitlements.aiMonthly - used),
        };
        return { ok: true, answer: instant, messages, quota: nextQuota };
      }
    }

    // Optional: production RAG microservice (services/ai-assistant)
    const aiToken = await mintAiServiceToken({
      userId,
      plan: quota.plan,
    });
    if (aiToken && process.env.AI_SERVICE_URL) {
      try {
        const rag = await callAiChat({
          token: aiToken,
          question: trimmed,
          vehicleId,
          locale,
        });
        const answer = [
          rag.markdown,
          "",
          `_confidence: ${rag.confidence.toFixed(2)}_`,
        ].join("\n");

        const db = await getDb();
        await db.insert(aiMessages).values([
          {
            id: randomUUID(),
            conversationId: conversation.id,
            role: "user",
            content: trimmed,
          },
          {
            id: randomUUID(),
            conversationId: conversation.id,
            role: "assistant",
            content: answer,
          },
        ]);
        await db
          .update(aiConversations)
          .set({ updatedAt: new Date() })
          .where(eq(aiConversations.id, conversation.id));

        const used = await incrementUsage(userId);
        const entitlements = await resolveUserPlanEntitlements(quota.plan);
        if (entitlements.aiHistory != null) {
          await trimConversationHistory(conversation.id, entitlements.aiHistory);
        }

        const messages = (await listMessages(conversation.id)).map(toView);
        const nextQuota: AdvisorQuota = {
          ...quota,
          used,
          remaining: Math.max(0, entitlements.aiMonthly - used),
        };
        return { ok: true, answer, messages, quota: nextQuota };
      } catch (ragError) {
        console.error("AI microservice call failed; falling back", ragError);
      }
    }

    const { text: contextBlock } = await buildAdvisorContext({
      userId,
      vehicleId,
      locale,
      advanced: quota.advanced,
    });

    const history = await listMessages(conversation.id);
    const historyForModel = history.slice(-12).map((m) => ({
      role: (m.role === "assistant" ? "assistant" : "user") as
        | "user"
        | "assistant",
      content: m.content,
    }));

    const aiConfig = await resolveAiConfig();
    const localMode = isLocalAiEndpoint(aiConfig.baseUrl);
    const dtcRef = buildDtcReferenceForQuestion(
      trimmed,
      contextBlock,
      locale,
    );

    const llmMessages: ChatMessage[] = [
      {
        role: "system",
        content: buildSystemPrompt(locale, quota.advanced, { localMode }),
      },
      {
        role: "system",
        content: contextBlock,
      },
      ...(dtcRef
        ? ([{ role: "system", content: dtcRef }] as ChatMessage[])
        : []),
      ...historyForModel,
      { role: "user", content: trimmed },
    ];

    // Local CPU models are slow — keep context short.
    if (localMode && llmMessages.length > 6) {
      const systemMsgs = llmMessages.filter((m) => m.role === "system");
      const tail = llmMessages.filter((m) => m.role !== "system").slice(-4);
      llmMessages.length = 0;
      llmMessages.push(...systemMsgs.slice(0, 2), ...tail);
    }

    const answer = await chatCompletion(llmMessages, {
      temperature: localMode ? 0.1 : undefined,
    });

    const db = await getDb();
    const userMsgId = randomUUID();
    const assistantMsgId = randomUUID();
    await db.insert(aiMessages).values([
      {
        id: userMsgId,
        conversationId: conversation.id,
        role: "user",
        content: trimmed,
      },
      {
        id: assistantMsgId,
        conversationId: conversation.id,
        role: "assistant",
        content: answer,
      },
    ]);
    await db
      .update(aiConversations)
      .set({ updatedAt: new Date() })
      .where(eq(aiConversations.id, conversation.id));

    const used = await incrementUsage(userId);
    const entitlements = await resolveUserPlanEntitlements(quota.plan);
    if (entitlements.aiHistory != null) {
      await trimConversationHistory(conversation.id, entitlements.aiHistory);
    }

    const messages = (await listMessages(conversation.id)).map(toView);
    const nextQuota: AdvisorQuota = {
      ...quota,
      used,
      remaining: Math.max(0, entitlements.aiMonthly - used),
    };

    return { ok: true, answer, messages, quota: nextQuota };
  } catch (error) {
    if (error instanceof OpenAiConfigError) {
      return { ok: false, error: "no_api_key", quota };
    }
    if (error instanceof OpenAiRequestError) {
      return { ok: false, error: "openai", quota };
    }
    console.error("askAdvisor failed", error);
    return { ok: false, error: "server", quota };
  }
}

export async function updateUserPlan(
  userId: string,
  plan: UserPlan,
): Promise<void> {
  const db = await getDb();
  await db
    .update(users)
    .set({ plan, updatedAt: new Date() })
    .where(eq(users.id, userId));
}
