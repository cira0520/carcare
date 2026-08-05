import type { DecodedVehicleData } from "./types";

/**
 * Map free-text NHTSA (and similar) labels onto CarCare enums / catalog keys.
 */

export function mapFuelType(
  fuelTypePrimary?: string | null,
  fuelTypeSecondary?: string | null,
): DecodedVehicleData["fuel"] {
  const primary = (fuelTypePrimary || "").toLowerCase();
  const secondary = (fuelTypeSecondary || "").toLowerCase();
  const combined = `${primary} ${secondary}`;

  if (!primary && !secondary) return null;
  if (combined.includes("electric") && (combined.includes("gas") || combined.includes("petrol") || combined.includes("diesel") || combined.includes("hybrid"))) {
    return "hybrid";
  }
  if (primary.includes("electric") || primary === "ev") return "electric";
  if (primary.includes("diesel")) return "diesel";
  if (primary.includes("hybrid") || secondary.includes("electric")) return "hybrid";
  if (primary.includes("lpg") || primary.includes("propane")) return "lpg";
  if (primary.includes("cng") || primary.includes("natural gas")) return "cng";
  if (
    primary.includes("gasoline") ||
    primary.includes("petrol") ||
    primary.includes("gas")
  ) {
    return "petrol";
  }
  return "other";
}

export function mapTransmission(
  style?: string | null,
): DecodedVehicleData["transmission"] {
  const s = (style || "").toLowerCase();
  if (!s) return null;
  if (s.includes("dual") || s.includes("dct") || s.includes("dsg")) return "dct";
  if (s.includes("cvt") || s.includes("continuously")) return "cvt";
  if (s.includes("automatic") || s.includes("a/t") || s.includes("auto")) {
    return "automatic";
  }
  if (s.includes("manual") || s.includes("m/t")) return "manual";
  return "other";
}

/** Best-effort map of NHTSA BodyClass → mobile.de-style BODY_TYPES keys. */
export function mapBodyClass(bodyClass?: string | null): string | null {
  const b = (bodyClass || "").toLowerCase();
  if (!b) return null;
  if (b.includes("convertible") || b.includes("cabriolet")) return "Cabrio";
  if (b.includes("sport utility") || b.includes("suv") || b.includes("multipurpose") || b.includes("mpv") || b.includes("crossover")) {
    return "OffRoad";
  }
  if (b.includes("wagon") || b.includes("estate")) return "EstateCar";
  if (b.includes("coupe") || b.includes("coupé")) return "SportsCar";
  if (b.includes("hatchback") || b.includes("mini") || b.includes("compact")) {
    return "SmallCar";
  }
  if (b.includes("van") || b.includes("minivan") || b.includes("bus")) return "Van";
  if (b.includes("sedan") || b.includes("saloon")) return "Limousine";
  if (b.includes("pickup") || b.includes("truck")) return "OffRoad";
  return "OtherCar";
}

export function buildEngineLabel(opts: {
  displacementL?: string | null;
  cylinders?: number | null;
  modelEngine?: string | null;
}): string | null {
  const parts: string[] = [];
  const disp = opts.displacementL?.trim();
  if (disp) {
    parts.push(disp.endsWith("L") || disp.endsWith("l") ? disp : `${disp}L`);
  }
  if (opts.cylinders && opts.cylinders > 0) {
    parts.push(`${opts.cylinders} cyl`);
  }
  if (parts.length) return parts.join(" · ");
  const fallback = opts.modelEngine?.trim();
  return fallback || null;
}

export function parsePositiveInt(value?: string | null): number | null {
  if (!value || !String(value).trim()) return null;
  const n = Number.parseInt(String(value).trim(), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function blankToNull(value?: string | null): string | null {
  const v = (value || "").trim();
  return v ? v : null;
}
