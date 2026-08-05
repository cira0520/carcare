import { describe, expect, it } from "vitest";
import { sanitizeVin, validateVin } from "./validate";
import {
  buildEngineLabel,
  mapBodyClass,
  mapFuelType,
  mapTransmission,
} from "./map-fields";

describe("sanitizeVin / validateVin", () => {
  it("uppercases and strips invalid characters", () => {
    expect(sanitizeVin(" 1hgcm82633a004352 ")).toBe("1HGCM82633A004352");
    expect(sanitizeVin("abc-def")).toBe("ABCDEF");
  });

  it("rejects wrong length", () => {
    const r = validateVin("SHORT");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("length");
  });

  it("rejects I/O/Q in charset after sanitize leaves short string", () => {
    // I is stripped → length fails
    const r = validateVin("1HGCM82633A00435I");
    expect(r.ok).toBe(false);
  });

  it("accepts a valid 17-char VIN", () => {
    const r = validateVin("1HGCM82633A004352");
    expect(r).toEqual({ ok: true, vin: "1HGCM82633A004352" });
  });
});

describe("field mappers", () => {
  it("maps fuel types", () => {
    expect(mapFuelType("Gasoline")).toBe("petrol");
    expect(mapFuelType("Diesel")).toBe("diesel");
    expect(mapFuelType("Electric")).toBe("electric");
    expect(mapFuelType("Gasoline", "Electric")).toBe("hybrid");
  });

  it("maps transmission", () => {
    expect(mapTransmission("Automatic")).toBe("automatic");
    expect(mapTransmission("Manual")).toBe("manual");
    expect(mapTransmission("Dual-Clutch Transmission (DCT)")).toBe("dct");
  });

  it("maps body class", () => {
    expect(mapBodyClass("Sedan/Saloon")).toBe("Limousine");
    expect(mapBodyClass("Sport Utility Vehicle (SUV)/Multi-Purpose Vehicle (MPV)")).toBe(
      "OffRoad",
    );
    expect(mapBodyClass("Convertible/Cabriolet")).toBe("Cabrio");
  });

  it("builds engine label", () => {
    expect(buildEngineLabel({ displacementL: "2.0", cylinders: 4 })).toBe(
      "2.0L · 4 cyl",
    );
    expect(buildEngineLabel({})).toBeNull();
  });
});
