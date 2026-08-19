import { describe, expect, it } from "vitest";
import {
  buildAttentionItems,
  computeHistoryScore,
  passportCompleteness,
  passportMissingItems,
  verificationLabel,
} from "./insights";

describe("vehicle insights", () => {
  it("labels verification honestly", () => {
    expect(verificationLabel("owner").label).toBe("User added");
    expect(verificationLabel("workshop_confirmed").label).toBe("Verified");
  });

  it("scores history from verification mix", () => {
    const score = computeHistoryScore([
      {
        id: "1",
        type: "oil",
        servedAt: "2026-01-01",
        odometerKm: 1000,
        workshop: null,
        notes: null,
        costTotal: null,
        currency: "EUR",
        verificationStatus: "workshop_confirmed",
      },
    ]);
    expect(score).toBeGreaterThan(0);
  });

  it("builds attention items for empty history", () => {
    const items = buildAttentionItems(
      {
        id: "v1",
        make: "BMW",
        model: "520d",
        year: 2019,
        fuel: "diesel",
        transmission: "automatic",
        currentKm: 100000,
      },
      [],
      null,
    );
    expect(items.some((i) => i.id === "no-services")).toBe(true);
  });

  it("passport completeness rewards enabled passport", () => {
    const low = passportCompleteness([], null);
    const high = passportCompleteness(
      [{ id: "1", type: "oil", servedAt: "2026-01-01", odometerKm: 1, workshop: null, notes: null, costTotal: null, currency: "EUR" }],
      { enabled: true, token: "t", publicUrl: "u", qrDataUrl: "q" },
    );
    expect(high).toBeGreaterThan(low);
  });

  it("lists passport gaps", () => {
    const missing = passportMissingItems([], null, { vin: null });
    expect(missing).toContain("Add at least one service record");
    expect(missing).toContain("Publish passport for sharing");
  });
});
