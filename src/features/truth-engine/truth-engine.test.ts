import { describe, expect, it } from "vitest";
import {
  confidenceForSource,
  CONFIDENCE_RULES,
  mapServiceVerification,
} from "./rules";
import {
  computeMileageIntegrity,
  detectMileageConflicts,
  type MileageObservation,
} from "./mileage";
import { computeEvidenceScore } from "./evidence";
import { computeVehicleIntegrityScore } from "./integrity";
import { computeVehicleHealthScore } from "./health";
import { detectDuplicateServices } from "./duplicates";
import {
  hashServiceRecord,
  verifyServiceRecordHash,
  databaseHashAnchor,
} from "./hash";
import { assessPurchase } from "./purchase";
import { compareVehicles } from "./compare";
import { buildAiTruthContext, type VehicleTruthSnapshot } from "./service";
import { generateSellerQuestions } from "./seller-questions";
import { detectMissingInformation } from "./missing";

function obs(
  partial: Partial<MileageObservation> &
    Pick<MileageObservation, "id" | "date" | "mileageKm" | "source">,
): MileageObservation {
  return {
    verificationStatus: "USER_REPORTED",
    confidence: 40,
    ...partial,
  };
}

describe("confidence rules", () => {
  it("keeps AI estimates out of verified bands", () => {
    const ai = confidenceForSource("AI");
    expect(ai.isEstimated).toBe(true);
    expect(ai.verificationStatus).toBe("ESTIMATED");
    expect(ai.confidence).toBeLessThanOrEqual(CONFIDENCE_RULES.AI_ESTIMATE.max);
  });

  it("scores workshop + document highly", () => {
    const conf = confidenceForSource("WORKSHOP", { hasDocument: true });
    expect(conf.confidence).toBeGreaterThanOrEqual(85);
    expect(conf.verificationStatus).toBe("VERIFIED");
  });

  it("boosts multi-source confirmation", () => {
    const conf = confidenceForSource("OBD", { independentSourceCount: 3 });
    expect(conf.confidence).toBeGreaterThanOrEqual(95);
  });

  it("maps legacy verification statuses", () => {
    expect(mapServiceVerification("workshop_confirmed").source).toBe("WORKSHOP");
    expect(mapServiceVerification("owner").verificationStatus).toBe(
      "USER_REPORTED",
    );
  });
});

describe("mileage integrity & conflicts", () => {
  it("detects possible mileage decrease without calling fraud", () => {
    const conflicts = detectMileageConflicts([
      obs({ id: "a", date: "2024-01-01", mileageKm: 210_000, source: "USER" }),
      obs({ id: "b", date: "2025-01-01", mileageKm: 190_000, source: "USER" }),
      obs({
        id: "c",
        date: "2026-01-01",
        mileageKm: 240_000,
        source: "WORKSHOP",
      }),
    ]);
    expect(conflicts.some((c) => c.type === "mileage_decrease")).toBe(true);
    expect(conflicts[0].title.toLowerCase()).toContain("inconsistency");
    expect(conflicts[0].description.toLowerCase()).not.toContain("fraud");
  });

  it("confirms multi-source mileage and scores high", () => {
    const result = computeMileageIntegrity([
      obs({ id: "u", date: "2026-08-01", mileageKm: 250_000, source: "USER" }),
      obs({
        id: "w",
        date: "2026-08-10",
        mileageKm: 250_120,
        source: "WORKSHOP",
        evidenceCount: 1,
      }),
      obs({ id: "o", date: "2026-08-12", mileageKm: 250_200, source: "OBD" }),
    ]);
    expect(result.confirmedBySources).toBeGreaterThanOrEqual(3);
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.decreases).toBe(0);
    expect(result.trustedCurrent?.mileageKm).toBeDefined();
  });

  it("scores manual-only history lower", () => {
    const result = computeMileageIntegrity([
      obs({ id: "1", date: "2025-01-01", mileageKm: 100_000, source: "USER" }),
      obs({ id: "2", date: "2026-01-01", mileageKm: 120_000, source: "USER" }),
    ]);
    expect(result.score).toBeLessThan(80);
  });
});

describe("evidence & integrity scores", () => {
  it("scores workshop invoice evidence high and user-only low", () => {
    const strong = computeEvidenceScore({
      verificationStatus: "workshop_confirmed",
      hasPdfAttachment: true,
      hasImageAttachment: true,
      hasParts: true,
      workshopName: true,
      odometerKm: 100_000,
    });
    const weak = computeEvidenceScore({
      verificationStatus: "owner",
      hasPdfAttachment: false,
      hasImageAttachment: false,
      hasParts: false,
      workshopName: false,
      odometerKm: null,
    });
    expect(strong.score).toBeGreaterThan(85);
    expect(weak.score).toBeLessThan(45);
  });

  it("keeps integrity and health as separate concepts", () => {
    const mileage = computeMileageIntegrity([
      obs({
        id: "w",
        date: "2026-01-01",
        mileageKm: 80_000,
        source: "WORKSHOP",
        evidenceCount: 1,
      }),
      obs({ id: "o", date: "2026-06-01", mileageKm: 85_000, source: "OBD" }),
    ]);
    const integrity = computeVehicleIntegrityScore({
      mileage,
      services: [
        {
          verificationStatus: "workshop_confirmed",
          evidence: computeEvidenceScore({
            verificationStatus: "workshop_confirmed",
            hasPdfAttachment: true,
            hasImageAttachment: false,
            hasParts: true,
            workshopName: true,
            odometerKm: 80_000,
          }),
          servedAt: "2026-01-01",
        },
      ],
      documentsCount: 2,
      hasVin: true,
      faultCount: 1,
      vehicleAgeYears: 8,
    });
    const health = computeVehicleHealthScore({
      services: [{ type: "oil", title: "Oil", servedAt: "2026-01-01" }],
      activeFaults: [{ kind: "dtc", severity: "high" }],
      currentKm: 85_000,
      year: 2018,
    });
    expect(integrity.totalScore).toBeGreaterThan(60);
    expect(health.totalScore).toBeLessThan(integrity.totalScore);
  });
});

describe("duplicates, hash, purchase, compare", () => {
  it("flags possible duplicate services without deleting", () => {
    const dups = detectDuplicateServices([
      {
        id: "1",
        servedAt: "2026-01-01",
        odometerKm: 100_000,
        type: "oil",
        workshop: "ACME",
        title: "Oil",
      },
      {
        id: "2",
        servedAt: "2026-01-01",
        odometerKm: 100_000,
        type: "oil",
        workshop: "ACME",
        title: "Oil change",
      },
    ]);
    expect(dups).toHaveLength(1);
    expect(dups[0].reason.toLowerCase()).toContain("duplicate");
  });

  it("generates and verifies service content hashes", () => {
    const input = {
      vin: "WBA12345678901234",
      servedAt: "2026-01-01",
      odometerKm: 100_000,
      type: "oil",
      title: "Oil service",
      workshop: "Shop",
      verificationStatus: "workshop_confirmed",
      verifiedAtIso: "2026-01-01T10:00:00.000Z",
    };
    const hash = hashServiceRecord(input);
    expect(hash).toHaveLength(64);
    expect(verifyServiceRecordHash(input, hash)).toBe(true);
    expect(verifyServiceRecordHash({ ...input, odometerKm: 99_999 }, hash)).toBe(
      false,
    );
    expect(databaseHashAnchor.kind).toBe("DatabaseHash");
  });

  it("assesses purchase without fraud language", () => {
    const mileage = computeMileageIntegrity([
      obs({
        id: "1",
        date: "2026-01-01",
        mileageKm: 100_000,
        source: "WORKSHOP",
      }),
    ]);
    const integrity = computeVehicleIntegrityScore({
      mileage,
      services: [],
      documentsCount: 0,
      hasVin: true,
      faultCount: 0,
      vehicleAgeYears: 5,
    });
    const health = computeVehicleHealthScore({
      services: [],
      activeFaults: [],
      currentKm: 100_000,
      year: 2020,
    });
    const purchase = assessPurchase({
      integrity,
      health,
      missing: detectMissingInformation({
        hasVin: true,
        hasObdMileage: false,
        services: [],
        documents: [],
        hasInsuranceDoc: false,
        currentKm: 100_000,
        year: 2020,
      }),
      anomalies: [],
    });
    expect(purchase.recommendation).toBeDefined();
    expect(JSON.stringify(purchase).toLowerCase()).not.toContain("fraud");
  });

  it("compares vehicles with explanation", () => {
    const emptyMileage = computeMileageIntegrity([]);
    const side = (id: string, integrityScore: number, healthScore: number) => ({
      id,
      label: id,
      mileageKm: 100_000,
      mileageConfidence: 50,
      integrity: {
        ...computeVehicleIntegrityScore({
          mileage: emptyMileage,
          services: [],
          documentsCount: integrityScore > 70 ? 3 : 0,
          hasVin: true,
          faultCount: 0,
          vehicleAgeYears: 5,
        }),
        totalScore: integrityScore,
      },
      health: {
        ...computeVehicleHealthScore({
          services: [{ type: "oil", title: "Oil", servedAt: "2026-01-01" }],
          activeFaults: [],
          currentKm: 100_000,
          year: 2019,
        }),
        totalScore: healthScore,
      },
      serviceCount: 2,
      verifiedCount: 1,
      openConflicts: 0,
      missingCount: 1,
    });
    const cmp = compareVehicles([side("BMW", 92, 81), side("Audi", 61, 79)]);
    expect(cmp.summary.toLowerCase()).toContain("documentation");
    expect(cmp.notes.length).toBeGreaterThan(0);
  });
});

describe("seller questions & AI context safety", () => {
  it("asks for timing belt invoice when unknown", () => {
    const missing = detectMissingInformation({
      hasVin: true,
      hasObdMileage: false,
      services: [],
      documents: [],
      hasInsuranceDoc: false,
      currentKm: 120_000,
      year: 2015,
    });
    const qs = generateSellerQuestions({ missing, conflicts: [] });
    expect(qs.some((q) => /timing belt/i.test(q))).toBe(true);
  });

  it("AI context instructs not to invent facts", () => {
    const mileage = computeMileageIntegrity([]);
    const integrity = computeVehicleIntegrityScore({
      mileage,
      services: [],
      documentsCount: 0,
      hasVin: false,
      faultCount: 0,
      vehicleAgeYears: 5,
    });
    const health = computeVehicleHealthScore({
      services: [],
      activeFaults: [],
      currentKm: 0,
      year: 2020,
    });
    const snap = {
      vehicleId: "v1",
      integrity,
      health,
      mileage,
      observations: [],
      timeline: [],
      whatWeKnow: [],
      missing: [],
      conflicts: [],
      anomalies: [],
      duplicates: [],
      purchase: assessPurchase({
        integrity,
        health,
        missing: [],
        anomalies: [],
      }),
      sellerQuestions: [],
      inspectionChecklist: [],
      services: [],
      carcareVerified: {
        eligible: false,
        integrity: 0,
        evidenceAvg: 0,
        verifiedRecords: 0,
        sources: 0,
        lastComputedAt: new Date().toISOString(),
        meaning: "test",
      },
    } as VehicleTruthSnapshot;

    const ctx = buildAiTruthContext(snap);
    expect(ctx).toContain("do not invent");
    expect(ctx.toLowerCase()).toContain("not mechanical health");
  });
});
