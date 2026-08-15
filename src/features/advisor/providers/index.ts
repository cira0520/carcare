import { getVehicleForUser } from "@/features/vehicles/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { listRemindersForVehicle } from "@/features/maintenance/service";
import { listExpensesForVehicle } from "@/features/expenses/service";
import { listDocumentsForVehicle } from "@/features/documents/service";
import { listFaultsForVehicle } from "@/features/faults/service";
import { computeHistoryTrust } from "@/features/service-book/verification";
import { maskVin } from "@/features/passport/token";
import { getVehicleHealthScore } from "@/features/health/service";
import {
  observeServiceIntervalKm,
  predictNextService,
} from "@/features/maintenance/prediction";
import type { ContextProvider } from "./types";
import { futureProviders } from "./future";

export type {
  ContextAttachment,
  ContextBlock,
  ContextProvider,
  ContextProviderInput,
  GatheredContext,
} from "./types";
export {
  flattenContextBlocks,
  gatherFromProviders,
} from "./types";
export { futureProviders } from "./future";

function formatServiceLine(s: {
  servedAt: string;
  type: string;
  odometerKm: number | null;
  title: string;
  verificationStatus: string;
  notes: string | null;
  parts: { name: string }[];
  workshop: string | null;
}): string {
  const parts =
    s.parts.length > 0
      ? ` parts=[${s.parts.map((p) => p.name).filter(Boolean).join(", ")}]`
      : "";
  const note = s.notes ? ` note=${s.notes.slice(0, 120)}` : "";
  const shop = s.workshop ? ` workshop=${s.workshop}` : "";
  return `- ${s.servedAt} | ${s.type} | km=${s.odometerKm ?? "?"} | ${s.title}${shop} | verify=${s.verificationStatus}${parts}${note}`;
}

export const vehicleBasicsProvider: ContextProvider = {
  id: "vehicle_basics",
  async collect({ userId, vehicleId }) {
    const vehicle = await getVehicleForUser(userId, vehicleId);
    if (!vehicle) return null;
    return {
      id: "vehicle_basics",
      title: "VEHICLE",
      body: [
        `- ${vehicle.make} ${vehicle.model} (${vehicle.year})`,
        `- engine: ${vehicle.engine || "unknown"}`,
        `- body: ${vehicle.bodyType || "unknown"}`,
        `- fuel: ${vehicle.fuel}`,
        `- transmission: ${vehicle.transmission}`,
        `- powerHp: ${vehicle.powerHp ?? "unknown"}`,
        // Masked: the full VIN identifies the car and may leave our infrastructure.
        `- vin: ${maskVin(vehicle.vin) || "unknown"}`,
        `- currentKm: ${vehicle.currentKm}`,
      ].join("\n"),
    };
  },
};

export const serviceHistoryProvider: ContextProvider = {
  id: "service_history",
  async collect({ userId, vehicleId }) {
    const services = await listServicesForVehicle(userId, vehicleId);
    const lines = ["SERVICE HISTORY (newest first, max 25)"];
    const recent = services.slice(0, 25);
    if (recent.length === 0) {
      lines.push("- (no service records yet)");
    } else {
      const last = recent[0];
      lines.push(
        `LAST SERVICE: ${last.servedAt} | ${last.type} | km=${last.odometerKm ?? "?"} | ${last.title}`,
      );
      for (const s of recent) {
        lines.push(formatServiceLine(s));
      }
      const repairs = services.filter((s) => s.type === "repairs").slice(0, 10);
      lines.push("", "RECORDED REPAIRS (from service book)");
      if (repairs.length === 0) {
        lines.push("- (none logged as repairs)");
      } else {
        for (const s of repairs) {
          lines.push(formatServiceLine(s));
        }
      }
    }
    return {
      id: "service_history",
      title: "SERVICE & REPAIRS",
      body: lines.join("\n"),
    };
  },
};

export const faultsProvider: ContextProvider = {
  id: "faults_dtc",
  async collect({ userId, vehicleId }) {
    const faults = await listFaultsForVehicle(userId, vehicleId);
    const active = faults.filter((f) => f.status === "active");
    const dtcs = active.filter((f) => f.kind === "dtc");
    const other = active.filter((f) => f.kind !== "dtc");
    const lines: string[] = [
      "ACTIVE DTC CODES",
      ...(dtcs.length === 0
        ? ["- (none)"]
        : dtcs.map(
            (f) =>
              `- ${f.code || "?"} | ${f.title} | severity=${f.severity ?? "?"} | since=${f.detectedAt ?? "?"}${f.description ? ` | ${f.description.slice(0, 100)}` : ""}`,
          )),
      "",
      "RECORDED FAULTS / SYMPTOMS (active)",
      ...(other.length === 0
        ? ["- (none)"]
        : other.map(
            (f) =>
              `- ${f.title} | severity=${f.severity ?? "?"} | since=${f.detectedAt ?? "?"}${f.description ? ` | ${f.description.slice(0, 100)}` : ""}`,
          )),
    ];
    return {
      id: "faults_dtc",
      title: "FAULTS & DTC",
      body: lines.join("\n"),
    };
  },
};

export const maintenanceProvider: ContextProvider = {
  id: "maintenance",
  async collect({ userId, vehicleId }) {
    const reminders = await listRemindersForVehicle(userId, vehicleId);
    const active = reminders.filter((r) => r.status === "active");
    const lines = [
      "PLANNED / DUE MAINTENANCE (active reminders)",
      ...(active.length === 0
        ? ["- (none)"]
        : active.slice(0, 15).map(
            (r) =>
              `- ${r.type} | dueDate=${r.dueDate ?? "—"} | dueKm=${r.dueKm ?? "—"} | ${r.title || ""}`,
          )),
    ];
    return {
      id: "maintenance",
      title: "PLANNED SERVICE",
      body: lines.join("\n"),
    };
  },
};

export const expensesDocumentsProvider: ContextProvider = {
  id: "expenses_documents",
  async collect({ userId, vehicleId, advanced }) {
    const [expenses, documents] = await Promise.all([
      listExpensesForVehicle(userId, vehicleId),
      listDocumentsForVehicle(userId, vehicleId),
    ]);
    const lines = [
      `DOCUMENTS ON FILE: ${documents.length}`,
      "",
      "RECENT EXPENSES (max 12)",
    ];
    if (expenses.length === 0) {
      lines.push("- (none)");
    } else {
      for (const e of expenses.slice(0, advanced ? 12 : 6)) {
        lines.push(
          `- ${e.spentAt} | ${e.category} | ${e.amount} ${e.currency} | ${e.note?.slice(0, 80) || ""}`,
        );
      }
    }
    return {
      id: "expenses_documents",
      title: "COSTS & DOCUMENTS",
      body: lines.join("\n"),
    };
  },
};

export const healthIntelligenceProvider: ContextProvider = {
  id: "health_intelligence",
  async collect({ userId, vehicleId }) {
    const [health, services, vehicle] = await Promise.all([
      getVehicleHealthScore(userId, vehicleId),
      listServicesForVehicle(userId, vehicleId),
      getVehicleForUser(userId, vehicleId),
    ]);
    if (!vehicle || !health) return null;
    const last = services[0] ?? null;
    const prediction = predictNextService({
      currentKm: vehicle.currentKm,
      lastServiceAt: last?.servedAt ?? null,
      lastServiceKm: last?.odometerKm ?? null,
      observedIntervalKm: observeServiceIntervalKm(services),
    });
    const lines = [
      `HEALTH SCORE: ${health.total ?? "insufficient"} / status=${health.status}`,
      `SUMMARY: ${health.summary}`,
      "CATEGORY SCORES (insufficient means not enough data — do NOT treat as perfect):",
      ...health.categories.map(
        (c) =>
          `- ${c.id}: ${c.insufficient ? "insufficient_data" : c.score}${c.notes[0] ? ` | ${c.notes[0]}` : ""}`,
      ),
      "",
      "ESTIMATED NEXT SERVICE (system estimate, not a guaranteed failure date):",
      `- status=${prediction.status} confidence=${prediction.confidence}`,
      `- dueKm=${prediction.estimatedDueKm ?? "—"} dueDate=${prediction.estimatedDueDate ?? "—"}`,
      `- ${prediction.reason}`,
      "",
      "When answering: distinguish known records vs estimates. Never invent mileage, repairs, or DTC. For safety issues advise professional inspection.",
    ];
    return {
      id: "health_intelligence",
      title: "VEHICLE HEALTH & PREDICTION",
      body: lines.join("\n"),
    };
  },
};

export const trustProvider: ContextProvider = {
  id: "trust",
  async collect({ userId, vehicleId, advanced }) {
    if (!advanced) return null;
    const services = await listServicesForVehicle(userId, vehicleId);
    const trust = computeHistoryTrust(
      services.map((s) => s.verificationStatus),
    );
    return {
      id: "trust",
      title: "HISTORY TRUST",
      body: `- score=${trust.score} level=${trust.level} records=${trust.total}`,
    };
  },
};

export const vehicleTruthProvider: ContextProvider = {
  id: "vehicle_truth",
  async collect({ userId, vehicleId, advanced, locale }) {
    if (!advanced) return null;
    const { getVehicleTruthForUser, buildAiTruthContext } = await import(
      "@/features/truth-engine"
    );
    const snap = await getVehicleTruthForUser(
      userId,
      vehicleId,
      locale || "en",
    );
    if (!snap) return null;
    return {
      id: "vehicle_truth",
      title: "VEHICLE TRUTH ENGINE",
      body: buildAiTruthContext(snap),
    };
  },
};

/** Default provider chain used by askAdvisor. */
export const defaultProviders: ContextProvider[] = [
  vehicleBasicsProvider,
  serviceHistoryProvider,
  faultsProvider,
  maintenanceProvider,
  expensesDocumentsProvider,
  healthIntelligenceProvider,
  trustProvider,
  vehicleTruthProvider,
  ...futureProviders,
];
