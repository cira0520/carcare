import { and, desc, eq, gte, isNull, lte, sql } from "drizzle-orm";
import { randomBytes } from "crypto";
import { getDb } from "@/lib/db/client";
import {
  workshopCustomers,
  workshopServiceRecords,
  workshopWorkOrders,
  type WorkOrderPriority,
  type WorkOrderStatus,
  type WorkshopWorkOrder,
} from "@/lib/db/schema/workshop";
import { writeAudit } from "./workshops";
import { publishWorkshopRecord } from "./vehicle-links";

export type WorkOrderInput = {
  customerId: string;
  vehicleId: string;
  problem: string;
  priority?: WorkOrderPriority;
  status?: WorkOrderStatus;
  assignedMemberId?: string | null;
  scheduledAt?: Date | null;
  estimatedHours?: string | null;
  notes?: string | null;
};

async function nextOrderNumber(workshopId: string): Promise<string> {
  const db = await getDb();
  const year = new Date().getFullYear();
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopWorkOrders)
    .where(eq(workshopWorkOrders.workshopId, workshopId));
  const n = Number(rows[0]?.count ?? 0) + 1;
  return `WO-${year}-${String(n).padStart(4, "0")}`;
}

export async function listWorkOrders(
  workshopId: string,
  opts?: { status?: WorkOrderStatus; day?: Date },
): Promise<WorkshopWorkOrder[]> {
  const db = await getDb();
  const conditions = [
    eq(workshopWorkOrders.workshopId, workshopId),
    isNull(workshopWorkOrders.archivedAt),
  ];
  if (opts?.status) {
    conditions.push(eq(workshopWorkOrders.status, opts.status));
  }
  if (opts?.day) {
    const start = new Date(opts.day);
    start.setHours(0, 0, 0, 0);
    const end = new Date(opts.day);
    end.setHours(23, 59, 59, 999);
    conditions.push(gte(workshopWorkOrders.scheduledAt, start));
    conditions.push(lte(workshopWorkOrders.scheduledAt, end));
  }
  return db
    .select()
    .from(workshopWorkOrders)
    .where(and(...conditions))
    .orderBy(desc(workshopWorkOrders.createdAt));
}

export async function getWorkOrder(
  workshopId: string,
  id: string,
): Promise<WorkshopWorkOrder | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopWorkOrders)
    .where(
      and(
        eq(workshopWorkOrders.id, id),
        eq(workshopWorkOrders.workshopId, workshopId),
        isNull(workshopWorkOrders.archivedAt),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function createWorkOrder(
  workshopId: string,
  actorUserId: string,
  input: WorkOrderInput,
): Promise<WorkshopWorkOrder> {
  const db = await getDb();
  const number = await nextOrderNumber(workshopId);
  const rows = await db
    .insert(workshopWorkOrders)
    .values({
      workshopId,
      number,
      customerId: input.customerId,
      vehicleId: input.vehicleId,
      problem: input.problem.trim(),
      priority: input.priority || "medium",
      status: input.status || "scheduled",
      assignedMemberId: input.assignedMemberId || null,
      scheduledAt: input.scheduledAt ?? null,
      estimatedHours: input.estimatedHours || null,
      notes: input.notes?.trim() || null,
    })
    .returning();
  const row = rows[0];
  if (!row) throw new Error("CREATE_FAILED");
  await writeAudit({
    workshopId,
    actorUserId,
    action: "work_order.created",
    entityType: "work_order",
    entityId: row.id,
  });

  try {
    const { sendTriggerNotification } = await import(
      "@/features/communications/hub"
    );
    await sendTriggerNotification({
      workshopId,
      customerId: row.customerId,
      vehicleId: row.vehicleId,
      workOrderId: row.id,
      actorUserId,
      triggerKey: "appointment_scheduled",
      vars: {
        termin: row.scheduledAt
          ? new Date(row.scheduledAt).toISOString().slice(0, 16).replace("T", " ")
          : "",
      },
    });
  } catch (error) {
    console.error("comm trigger appointment_scheduled failed", error);
  }

  return row;
}

export async function updateWorkOrderStatus(
  workshopId: string,
  workOrderId: string,
  actorUserId: string,
  status: WorkOrderStatus,
): Promise<WorkshopWorkOrder> {
  const db = await getDb();
  const existing = await getWorkOrder(workshopId, workOrderId);
  if (!existing) throw new Error("NOT_FOUND");

  const rows = await db
    .update(workshopWorkOrders)
    .set({ status, updatedAt: new Date() })
    .where(eq(workshopWorkOrders.id, workOrderId))
    .returning();
  const row = rows[0];
  if (!row) throw new Error("UPDATE_FAILED");

  await writeAudit({
    workshopId,
    actorUserId,
    action: "work_order.status",
    entityType: "work_order",
    entityId: workOrderId,
    meta: { status },
  });

  if (status === "completed" && existing.status !== "completed") {
    await createRecordFromWorkOrder(workshopId, actorUserId, row);
  }

  try {
    const { sendTriggerNotification } = await import(
      "@/features/communications/hub"
    );
    const trigger =
      status === "open" && existing.status !== "open"
        ? "vehicle_received"
        : status === "in_progress" && existing.status !== "in_progress"
          ? "diagnostics_done"
          : status === "waiting_parts" && existing.status !== "waiting_parts"
            ? "approval_needed"
            : status === "completed" && existing.status !== "completed"
              ? "ready_for_pickup"
              : status === "canceled" && existing.status !== "canceled"
                ? "appointment_canceled"
                : status === "scheduled" && existing.status !== "scheduled"
                  ? "appointment_changed"
                  : null;

    if (trigger) {
      await sendTriggerNotification({
        workshopId,
        customerId: row.customerId,
        vehicleId: row.vehicleId,
        workOrderId: row.id,
        actorUserId,
        triggerKey: trigger,
      });
      if (trigger === "ready_for_pickup") {
        await sendTriggerNotification({
          workshopId,
          customerId: row.customerId,
          vehicleId: row.vehicleId,
          workOrderId: row.id,
          actorUserId,
          triggerKey: "repair_completed",
        });
      }
    }
  } catch (error) {
    console.error("comm trigger on WO status failed", error);
  }

  return row;
}

async function createRecordFromWorkOrder(
  workshopId: string,
  actorUserId: string,
  wo: WorkshopWorkOrder,
) {
  const db = await getDb();
  const shareToken = randomBytes(16).toString("hex");
  const today = new Date().toISOString().slice(0, 10);
  const inserted = await db
    .insert(workshopServiceRecords)
    .values({
      workshopId,
      workOrderId: wo.id,
      customerId: wo.customerId,
      vehicleId: wo.vehicleId,
      servedAt: today,
      workDone: wo.problem,
      diagnosis: null,
      laborCost: "0",
      partsCost: "0",
      totalCost: "0",
      notes: wo.notes,
      shareToken,
      mechanicMemberId: wo.assignedMemberId,
    })
    .returning();

  await db
    .update(workshopCustomers)
    .set({ lastVisitAt: today, updatedAt: new Date() })
    .where(eq(workshopCustomers.id, wo.customerId));

  await writeAudit({
    workshopId,
    actorUserId,
    action: "record.auto_created",
    entityType: "service_record",
    entityId: inserted[0]?.id,
  });

  if (inserted[0]?.id) {
    await publishWorkshopRecord(inserted[0].id);
  }
}

export async function countOpenWorkOrders(workshopId: string): Promise<number> {
  const db = await getDb();
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(workshopWorkOrders)
    .where(
      and(
        eq(workshopWorkOrders.workshopId, workshopId),
        isNull(workshopWorkOrders.archivedAt),
        sql`${workshopWorkOrders.status} not in ('completed', 'canceled')`,
      ),
    );
  return Number(rows[0]?.count ?? 0);
}

export type ServiceRecordInput = {
  customerId: string;
  vehicleId: string;
  workOrderId?: string | null;
  servedAt: string;
  odometerKm?: number | null;
  diagnosis?: string | null;
  workDone?: string | null;
  partsJson?: string | null;
  laborCost?: string;
  partsCost?: string;
  notes?: string | null;
  mechanicMemberId?: string | null;
};

export async function listServiceRecords(workshopId: string) {
  const db = await getDb();
  return db
    .select()
    .from(workshopServiceRecords)
    .where(
      and(
        eq(workshopServiceRecords.workshopId, workshopId),
        isNull(workshopServiceRecords.archivedAt),
      ),
    )
    .orderBy(desc(workshopServiceRecords.servedAt));
}

export async function createServiceRecord(
  workshopId: string,
  actorUserId: string,
  input: ServiceRecordInput,
) {
  const db = await getDb();
  const labor = Number(input.laborCost || 0);
  const parts = Number(input.partsCost || 0);
  const total = labor + parts;
  const rows = await db
    .insert(workshopServiceRecords)
    .values({
      workshopId,
      workOrderId: input.workOrderId || null,
      customerId: input.customerId,
      vehicleId: input.vehicleId,
      servedAt: input.servedAt,
      odometerKm: input.odometerKm ?? null,
      diagnosis: input.diagnosis?.trim() || null,
      workDone: input.workDone?.trim() || null,
      partsJson: input.partsJson || null,
      laborCost: labor.toFixed(2),
      partsCost: parts.toFixed(2),
      totalCost: total.toFixed(2),
      notes: input.notes?.trim() || null,
      mechanicMemberId: input.mechanicMemberId || null,
      shareToken: randomBytes(16).toString("hex"),
    })
    .returning();
  const row = rows[0];
  if (!row) throw new Error("CREATE_FAILED");

  await db
    .update(workshopCustomers)
    .set({
      lastVisitAt: input.servedAt,
      totalSpent: sql`${workshopCustomers.totalSpent} + ${total.toFixed(2)}`,
      updatedAt: new Date(),
    })
    .where(eq(workshopCustomers.id, input.customerId));

  await writeAudit({
    workshopId,
    actorUserId,
    action: "record.created",
    entityType: "service_record",
    entityId: row.id,
  });

  // No-op unless the owner approved the link for this vehicle.
  await publishWorkshopRecord(row.id);

  return row;
}

export async function monthRevenue(workshopId: string): Promise<number> {
  const db = await getDb();
  const start = new Date();
  start.setDate(1);
  const startStr = start.toISOString().slice(0, 10);
  const rows = await db
    .select({
      total: sql<string>`coalesce(sum(${workshopServiceRecords.totalCost}), 0)`,
    })
    .from(workshopServiceRecords)
    .where(
      and(
        eq(workshopServiceRecords.workshopId, workshopId),
        isNull(workshopServiceRecords.archivedAt),
        gte(workshopServiceRecords.servedAt, startStr),
      ),
    );
  return Number(rows[0]?.total ?? 0);
}
