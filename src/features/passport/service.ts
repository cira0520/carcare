import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  maintenanceReminders,
  serviceAttachments,
  serviceParts,
  serviceRecords,
  vehicles,
  type ServiceAttachment,
  type ServicePart,
  type ServiceRecord,
  type Vehicle,
} from "@/lib/db/schema";
import { getVehicleForUser } from "@/features/vehicles/service";
import { computeReminderUrgency, type ReminderUrgency } from "@/features/maintenance/status";
import { computeHistoryTrust } from "@/features/service-book/verification";
import { toDisplayMediaUrl } from "@/lib/storage/s3";
import {
  createPassportToken,
  generatePassportQrDataUrl,
  maskVin,
  passportPublicUrl,
} from "./token";

export type PublicServiceEntry = {
  id: string;
  type: string;
  servedAt: string;
  odometerKm: number | null;
  workshop: string | null;
  notes: string | null;
  costTotal: string | null;
  currency: string;
  verificationStatus: string;
  parts: { name: string; partNumber: string | null }[];
  imageCount: number;
};

export type PublicReminderEntry = {
  id: string;
  type: string;
  title: string | null;
  triggerMode: string;
  dueDate: string | null;
  dueKm: number | null;
  urgency: ReminderUrgency;
};

export type PublicPassport = {
  token: string;
  vehicle: {
    make: string;
    model: string;
    year: number;
    engine: string | null;
    bodyType: string | null;
    fuel: string;
    transmission: string;
    powerHp: number | null;
    vinMasked: string | null;
    currentKm: number;
    photoUrl: string | null;
  };
  services: PublicServiceEntry[];
  mileageLog: { date: string; km: number; label: string }[];
  reminders: PublicReminderEntry[];
  trust: {
    score: number;
    level: string;
    total: number;
    counts: Record<string, number>;
  };
  /** Set on static demo passports for localized recommendation copy */
  demoVehicleKey?: "bmw" | "focus";
};

export type OwnerPassportState = {
  vehicle: Vehicle;
  enabled: boolean;
  token: string | null;
  publicUrl: string | null;
  qrDataUrl: string | null;
};

async function ensureToken(vehicle: Vehicle): Promise<string> {
  if (vehicle.passportToken) return vehicle.passportToken;

  const db = await getDb();
  for (let attempt = 0; attempt < 5; attempt++) {
    const token = createPassportToken();
    try {
      const updated = await db
        .update(vehicles)
        .set({
          passportToken: token,
          updatedAt: new Date(),
        })
        .where(eq(vehicles.id, vehicle.id))
        .returning();
      if (updated[0]?.passportToken) return updated[0].passportToken;
    } catch {
      // unique collision — retry
    }
  }
  throw new Error("TOKEN_CREATE_FAILED");
}

export async function getOwnerPassportState(
  userId: string,
  vehicleId: string,
  locale: string,
): Promise<OwnerPassportState | null> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;

  const token = vehicle.passportToken;
  const enabled = Boolean(vehicle.passportEnabled);
  const publicUrl =
    enabled && token ? passportPublicUrl(token, locale) : null;
  const qrDataUrl = publicUrl
    ? await generatePassportQrDataUrl(publicUrl)
    : null;

  return {
    vehicle,
    enabled,
    token,
    publicUrl,
    qrDataUrl,
  };
}

export async function enablePassport(
  userId: string,
  vehicleId: string,
): Promise<Vehicle | null> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;

  const token = await ensureToken(vehicle);
  const db = await getDb();
  const updated = await db
    .update(vehicles)
    .set({
      passportToken: token,
      passportEnabled: true,
      updatedAt: new Date(),
    })
    .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))
    .returning();

  return updated[0] ?? null;
}

export async function disablePassport(
  userId: string,
  vehicleId: string,
): Promise<Vehicle | null> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;

  const db = await getDb();
  const updated = await db
    .update(vehicles)
    .set({
      passportEnabled: false,
      updatedAt: new Date(),
    })
    .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))
    .returning();

  return updated[0] ?? null;
}

export async function regeneratePassportToken(
  userId: string,
  vehicleId: string,
): Promise<Vehicle | null> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;

  const db = await getDb();
  for (let attempt = 0; attempt < 5; attempt++) {
    const token = createPassportToken();
    try {
      const updated = await db
        .update(vehicles)
        .set({
          passportToken: token,
          updatedAt: new Date(),
        })
        .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))
        .returning();
      if (updated[0]) return updated[0];
    } catch {
      // retry on unique collision
    }
  }
  throw new Error("TOKEN_CREATE_FAILED");
}

export async function getPublicPassport(
  token: string,
): Promise<PublicPassport | null> {
  if (!token?.trim()) return null;

  const db = await getDb();
  const vehicleRows: Vehicle[] = await db
    .select()
    .from(vehicles)
    .where(
      and(
        eq(vehicles.passportToken, token),
        eq(vehicles.passportEnabled, true),
        isNull(vehicles.archivedAt),
      ),
    )
    .limit(1);

  const vehicle = vehicleRows[0];
  if (!vehicle) return null;

  const records: ServiceRecord[] = await db
    .select()
    .from(serviceRecords)
    .where(eq(serviceRecords.vehicleId, vehicle.id))
    .orderBy(desc(serviceRecords.servedAt), desc(serviceRecords.createdAt));

  const ids = records.map((r) => r.id);
  const allParts: ServicePart[] =
    ids.length === 0
      ? []
      : await db
          .select()
          .from(serviceParts)
          .where(inArray(serviceParts.serviceRecordId, ids))
          .orderBy(asc(serviceParts.name));

  const allAttachments: ServiceAttachment[] =
    ids.length === 0
      ? []
      : await db
          .select()
          .from(serviceAttachments)
          .where(inArray(serviceAttachments.serviceRecordId, ids));

  const services: PublicServiceEntry[] = records.map((record) => ({
    id: record.id,
    type: record.type,
    servedAt: record.servedAt,
    odometerKm: record.odometerKm,
    workshop: record.workshop,
    notes: record.notes,
    costTotal: record.costTotal,
    currency: record.currency || "EUR",
    verificationStatus: record.verificationStatus || "owner",
    parts: allParts
      .filter((p) => p.serviceRecordId === record.id)
      .map((p) => ({ name: p.name, partNumber: p.partNumber })),
    imageCount: allAttachments.filter(
      (a) => a.serviceRecordId === record.id && a.kind === "image",
    ).length,
  }));

  const trust = computeHistoryTrust(
    services.map((s) => s.verificationStatus),
  );

  const mileageLog = [
    {
      date: new Date().toISOString().slice(0, 10),
      km: vehicle.currentKm,
      label: "current",
    },
    ...records
      .filter((r) => r.odometerKm != null)
      .map((r) => ({
        date: r.servedAt,
        km: r.odometerKm as number,
        label: r.type,
      })),
  ];

  const reminderRows = await db
    .select({
      id: maintenanceReminders.id,
      type: maintenanceReminders.type,
      title: maintenanceReminders.title,
      triggerMode: maintenanceReminders.triggerMode,
      dueDate: maintenanceReminders.dueDate,
      dueKm: maintenanceReminders.dueKm,
      notifyDaysBefore: maintenanceReminders.notifyDaysBefore,
      notifyKmBefore: maintenanceReminders.notifyKmBefore,
      status: maintenanceReminders.status,
    })
    .from(maintenanceReminders)
    .where(
      and(
        eq(maintenanceReminders.vehicleId, vehicle.id),
        eq(maintenanceReminders.status, "active"),
      ),
    )
    .orderBy(asc(maintenanceReminders.dueDate));

  const reminders: PublicReminderEntry[] = reminderRows.map(
    (row: {
      id: string;
      type: string;
      title: string | null;
      triggerMode: string;
      dueDate: string | null;
      dueKm: number | null;
      notifyDaysBefore: number;
      notifyKmBefore: number;
      status: string;
    }) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      triggerMode: row.triggerMode,
      dueDate: row.dueDate,
      dueKm: row.dueKm,
      urgency: computeReminderUrgency(row, vehicle.currentKm),
    }),
  );

  return {
    token,
    vehicle: {
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      engine: vehicle.engine,
      bodyType: vehicle.bodyType,
      fuel: vehicle.fuel,
      transmission: vehicle.transmission,
      powerHp: vehicle.powerHp,
      vinMasked: maskVin(vehicle.vin),
      currentKm: vehicle.currentKm,
      photoUrl: toDisplayMediaUrl(vehicle.photoUrl),
    },
    services,
    mileageLog,
    reminders,
    trust,
  };
}
