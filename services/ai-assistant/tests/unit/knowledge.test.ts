import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import { dtcEntrySchema } from "../../src/application/knowledge/schemas.js";
import { detectStructuredSource } from "../../src/application/knowledge/importers.js";

const knowledgeDir = join(process.cwd(), "data/knowledge");

describe("knowledge datasets", () => {
  it("ships a large generic OBD catalog", () => {
    const dtcs = JSON.parse(
      readFileSync(join(knowledgeDir, "obd-generic-dtcs.json"), "utf8"),
    ) as unknown[];
    expect(dtcs.length).toBeGreaterThanOrEqual(200);
    const sample = dtcEntrySchema.parse(dtcs[0]);
    expect(sample.code).toMatch(/^[PCBU][0-9A-F]{4}$/i);
  });

  it("ships manufacturers worldwide", () => {
    const mfrs = JSON.parse(
      readFileSync(join(knowledgeDir, "manufacturers.json"), "utf8"),
    ) as unknown[];
    expect(mfrs.length).toBeGreaterThanOrEqual(50);
  });

  it("detects importer source kinds", () => {
    expect(detectStructuredSource("obd-generic-dtcs.json")).toBe("obd-dtcs");
    expect(detectStructuredSource("obd-generic-skeletons.json")).toBe("obd-skeletons");
    expect(detectStructuredSource("manufacturers.json")).toBe("manufacturers");
    expect(detectStructuredSource("models-engines.json")).toBe("models-engines");
    expect(detectStructuredSource("manual.pdf")).toBe("document");
    expect(detectStructuredSource("export.csv")).toBe("csv-dtcs");
  });
});
