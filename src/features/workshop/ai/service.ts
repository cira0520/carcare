import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopServiceRecords,
  workshopVehicles,
  workshops,
} from "@/lib/db/schema/workshop";
import {
  chatCompletion,
  OpenAiConfigError,
  OpenAiRequestError,
} from "@/features/advisor/openai";
import {
  buildDtcReferenceForQuestion,
  buildSystemPrompt,
} from "@/features/advisor/context";
import {
  isLocalAiEndpoint,
  resolveAiConfig,
} from "@/features/advisor/ai-config";
import { normalizeWorkshopPlan } from "../plans";
import { resolveWorkshopPlanEntitlements } from "@/features/billing/plan-catalog";

function currentYearMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export type WorkshopAiQuota = {
  used: number;
  limit: number;
  remaining: number;
  advanced: boolean;
  plan: string;
};

export async function getWorkshopAiQuota(
  workshopId: string,
): Promise<WorkshopAiQuota> {
  const db = await getDb();
  const rows = await db
    .select({
      plan: workshops.plan,
      aiUsedMonth: workshops.aiUsedMonth,
      aiUsedCount: workshops.aiUsedCount,
    })
    .from(workshops)
    .where(eq(workshops.id, workshopId))
    .limit(1);
  const row = rows[0];
  const plan = normalizeWorkshopPlan(row?.plan);
  const entitlements = await resolveWorkshopPlanEntitlements(plan);
  const month = currentYearMonth();
  const used =
    row?.aiUsedMonth === month ? Number(row.aiUsedCount ?? 0) : 0;
  return {
    used,
    limit: entitlements.aiMonthly,
    remaining: Math.max(0, entitlements.aiMonthly - used),
    advanced: entitlements.aiAdvanced,
    plan,
  };
}

async function incrementWorkshopAiUsage(workshopId: string): Promise<void> {
  const db = await getDb();
  const month = currentYearMonth();
  const rows = await db
    .select({
      aiUsedMonth: workshops.aiUsedMonth,
      aiUsedCount: workshops.aiUsedCount,
    })
    .from(workshops)
    .where(eq(workshops.id, workshopId))
    .limit(1);
  const row = rows[0];
  const nextCount =
    row?.aiUsedMonth === month ? Number(row.aiUsedCount ?? 0) + 1 : 1;
  await db
    .update(workshops)
    .set({
      aiUsedMonth: month,
      aiUsedCount: nextCount,
      updatedAt: new Date(),
    })
    .where(eq(workshops.id, workshopId));
}

async function buildWorkshopVehicleContext(
  workshopId: string,
  vehicleId: string,
): Promise<string> {
  const db = await getDb();
  const vehicles = await db
    .select()
    .from(workshopVehicles)
    .where(
      and(
        eq(workshopVehicles.id, vehicleId),
        eq(workshopVehicles.workshopId, workshopId),
        isNull(workshopVehicles.archivedAt),
      ),
    )
    .limit(1);
  const v = vehicles[0];
  if (!v) throw new Error("VEHICLE_NOT_FOUND");

  const records = await db
    .select()
    .from(workshopServiceRecords)
    .where(
      and(
        eq(workshopServiceRecords.workshopId, workshopId),
        eq(workshopServiceRecords.vehicleId, vehicleId),
        isNull(workshopServiceRecords.archivedAt),
      ),
    )
    .orderBy(desc(workshopServiceRecords.servedAt))
    .limit(15);

  const lines = [
    `Vehicle: ${v.make} ${v.model} (${v.year})`,
    `Engine: ${v.engine || "unknown"}`,
    `Fuel: ${v.fuel}, Transmission: ${v.transmission}`,
    `Plate: ${v.plate || "n/a"}, VIN: ${v.vin || "n/a"}`,
    `Odometer: ${v.currentKm} km`,
    `Color: ${v.color || "n/a"}`,
    `Notes: ${v.notes || "none"}`,
    "",
    "Recent workshop service records:",
  ];
  if (records.length === 0) {
    lines.push("- none yet");
  } else {
    for (const r of records) {
      lines.push(
        `- ${r.servedAt}: ${r.workDone || r.diagnosis || "service"} | labor ${r.laborCost} + parts ${r.partsCost} = ${r.totalCost} ${r.currency}`,
      );
    }
  }
  return lines.join("\n");
}

export type AskWorkshopAiResult =
  | { ok: true; answer: string; quota: WorkshopAiQuota }
  | { ok: false; error: string; quota?: WorkshopAiQuota };

export async function askWorkshopAi(input: {
  workshopId: string;
  vehicleId: string;
  question: string;
  locale: string;
}): Promise<AskWorkshopAiResult> {
  const question = input.question.trim();
  if (question.length < 2) {
    return { ok: false, error: "validation" };
  }

  const quota = await getWorkshopAiQuota(input.workshopId);
  if (quota.remaining <= 0) {
    return { ok: false, error: "quota", quota };
  }

  try {
    const context = await buildWorkshopVehicleContext(
      input.workshopId,
      input.vehicleId,
    );
    const aiConfig = await resolveAiConfig();
    const localMode = isLocalAiEndpoint(aiConfig.baseUrl);
    const system = buildSystemPrompt(input.locale, quota.advanced, {
      localMode,
    });
    const dtcRef = buildDtcReferenceForQuestion(question, context, input.locale);
    const answer = await chatCompletion([
      { role: "system", content: system },
      ...(dtcRef
        ? ([{ role: "system" as const, content: dtcRef }] as const)
        : []),
      {
        role: "user",
        content: `Workshop vehicle dossier:\n${context}\n\nMechanic / advisor question:\n${question}`,
      },
    ]);
    await incrementWorkshopAiUsage(input.workshopId);
    const nextQuota = await getWorkshopAiQuota(input.workshopId);
    return { ok: true, answer, quota: nextQuota };
  } catch (error) {
    if (error instanceof OpenAiConfigError) {
      return { ok: false, error: "openai_config", quota };
    }
    if (error instanceof OpenAiRequestError) {
      return { ok: false, error: "openai_request", quota };
    }
    if (error instanceof Error && error.message === "VEHICLE_NOT_FOUND") {
      return { ok: false, error: "vehicle", quota };
    }
    return { ok: false, error: "server", quota };
  }
}
