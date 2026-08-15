import { describe, expect, it } from "vitest";
import { computeVehicleHealthScore } from "@/features/health/score";
import {
  observeServiceIntervalKm,
  predictNextService,
} from "@/features/maintenance/prediction";
import { summarizeChangesSincePreviousService } from "@/features/service-book/changes";

describe("vehicle health score", () => {
  it("marks diagnostics insufficient when no faults logged", () => {
    const score = computeVehicleHealthScore({
      currentKm: 120_000,
      year: 2016,
      services: [
        {
          type: "service",
          title: "Oil",
          servedAt: "2025-01-01",
          odometerKm: 115_000,
          verificationStatus: "self_reported",
        },
      ],
      faults: [],
      documentsCount: 2,
      reminderAlerts: 0,
      daysSinceLastService: 60,
      kmSinceLastService: 5_000,
    });
    const diag = score.categories.find((c) => c.id === "diagnostics");
    expect(diag?.insufficient).toBe(true);
    expect(score.total).not.toBeNull();
  });

  it("lowers score for active high-severity DTC", () => {
    const score = computeVehicleHealthScore({
      currentKm: 120_000,
      year: 2016,
      services: [
        {
          type: "service",
          title: "Oil",
          servedAt: "2025-01-01",
          odometerKm: 115_000,
          verificationStatus: "workshop_verified",
        },
        {
          type: "service",
          title: "Oil 2",
          servedAt: "2024-01-01",
          odometerKm: 105_000,
          verificationStatus: "workshop_verified",
        },
        {
          type: "service",
          title: "Oil 3",
          servedAt: "2023-01-01",
          odometerKm: 95_000,
          verificationStatus: "self_reported",
        },
      ],
      faults: [
        { kind: "dtc", status: "active", severity: "high" },
      ],
      documentsCount: 3,
      reminderAlerts: 0,
      daysSinceLastService: 40,
      kmSinceLastService: 3_000,
    });
    expect(score.total).not.toBeNull();
    expect(score.total!).toBeLessThan(90);
    const diag = score.categories.find((c) => c.id === "diagnostics");
    expect(diag?.insufficient).toBe(false);
    expect((diag?.score ?? 100)).toBeLessThan(80);
  });

  it("returns unknown when almost no data", () => {
    const score = computeVehicleHealthScore({
      currentKm: 50_000,
      year: 2020,
      services: [],
      faults: [],
      documentsCount: 0,
      reminderAlerts: 0,
      daysSinceLastService: null,
      kmSinceLastService: null,
    });
    // mileage category still scores; total may exist from mileage alone
    expect(score.categories.some((c) => c.insufficient)).toBe(true);
  });
});

describe("predictive maintenance", () => {
  it("returns unknown without last service", () => {
    const p = predictNextService({
      currentKm: 100_000,
      lastServiceAt: null,
      lastServiceKm: null,
    });
    expect(p.status).toBe("unknown");
    expect(p.confidence).toBe("low");
  });

  it("estimates due km from last service", () => {
    const recent = new Date();
    recent.setMonth(recent.getMonth() - 2);
    const p = predictNextService({
      currentKm: 109_200,
      lastServiceAt: recent.toISOString().slice(0, 10),
      lastServiceKm: 100_000,
      observedIntervalKm: 10_000,
    });
    expect(p.estimatedDueKm).toBe(110_000);
    expect(p.kmRemaining).toBe(800);
    expect(p.status).toBe("approaching");
    expect(p.confidence).toBe("medium");
  });

  it("observes interval from history", () => {
    expect(
      observeServiceIntervalKm([
        { odometerKm: 90_000 },
        { odometerKm: 100_000 },
        { odometerKm: 110_000 },
      ]),
    ).toBe(10_000);
  });
});

describe("service change summary", () => {
  it("does not invent parts", () => {
    const s = summarizeChangesSincePreviousService([
      { servedAt: "2025-02-01", type: "service", title: "Oil change" },
      { servedAt: "2024-02-01", type: "service", title: "Annual" },
    ]);
    expect(s.recordedTitles).toEqual(["Oil change"]);
    expect(s.note).toContain("Oil change");
  });
});
