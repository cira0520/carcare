/**
 * Vehicle Health Score — modular, explainable 0–100 score.
 * Uses only data already present in CarCare. Missing categories are
 * marked "insufficient" and do not inflate the score as if perfect.
 */

export type HealthCategoryId =
  | "maintenance"
  | "serviceHistory"
  | "diagnostics"
  | "documentation"
  | "mileage";

export type HealthCategory = {
  id: HealthCategoryId;
  score: number | null;
  /** When null score — not enough data to judge. */
  insufficient: boolean;
  weight: number;
  labelKey: string;
  notes: string[];
};

export type VehicleHealthScore = {
  total: number | null;
  status: "good" | "fair" | "attention" | "critical" | "unknown";
  categories: HealthCategory[];
  summary: string;
  dataProvenance: "computed";
  computedAt: string;
};

export type HealthScoreInput = {
  locale?: string;
  currentKm: number;
  year: number;
  services: Array<{
    type: string;
    title: string;
    servedAt: string;
    odometerKm: number | null;
    verificationStatus: string;
  }>;
  faults: Array<{
    kind: string;
    status: string;
    severity: string | null;
  }>;
  documentsCount: number;
  /** Active reminders due soon / overdue */
  reminderAlerts: number;
  /** Days since last service; null if never serviced */
  daysSinceLastService: number | null;
  kmSinceLastService: number | null;
};

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function t(locale: string | undefined, sr: string, en: string) {
  return locale?.startsWith("sr") ? sr : en;
}

/**
 * Deterministic health score. Categories without enough signal are
 * excluded from the weighted average (not treated as 100).
 */
export function computeVehicleHealthScore(
  input: HealthScoreInput,
): VehicleHealthScore {
  const locale = input.locale;
  const categories: HealthCategory[] = [];

  // --- Maintenance (interval adherence) ---
  const maintNotes: string[] = [];
  let maintScore: number | null = null;
  let maintInsufficient = false;
  if (input.daysSinceLastService == null && input.kmSinceLastService == null) {
    maintInsufficient = true;
    maintNotes.push(
      t(locale, "Nema unetog servisa — nedovoljno podataka", "No service logged — insufficient data"),
    );
  } else {
    let score = 88;
    if (input.kmSinceLastService != null) {
      if (input.kmSinceLastService > 12_000) {
        score -= 35;
        maintNotes.push(
          t(locale, "Prekoračen interval servisa (km)", "Service interval exceeded (km)"),
        );
      } else if (input.kmSinceLastService > 9_000) {
        score -= 15;
        maintNotes.push(
          t(locale, "Servis se približava (km)", "Service approaching (km)"),
        );
      } else {
        maintNotes.push(
          t(locale, "Kilometraža od poslednjeg servisa u okviru", "Mileage since last service is within range"),
        );
      }
    }
    if (input.daysSinceLastService != null) {
      if (input.daysSinceLastService > 400) {
        score -= 30;
        maintNotes.push(
          t(locale, "Dugo bez servisa (datum)", "Long time since last service"),
        );
      } else if (input.daysSinceLastService > 300) {
        score -= 12;
        maintNotes.push(
          t(locale, "Servis uskoro po datumu", "Service due soon by date"),
        );
      }
    }
    if (input.reminderAlerts > 0) {
      score -= Math.min(20, input.reminderAlerts * 8);
      maintNotes.push(
        t(
          locale,
          `${input.reminderAlerts} aktivnih podsetnika zahtevaju pažnju`,
          `${input.reminderAlerts} active reminder(s) need attention`,
        ),
      );
    }
    maintScore = clamp(score);
  }
  categories.push({
    id: "maintenance",
    score: maintScore,
    insufficient: maintInsufficient,
    weight: 30,
    labelKey: "maintenance",
    notes: maintNotes,
  });

  // --- Service history completeness ---
  const histNotes: string[] = [];
  let histScore: number | null = null;
  let histInsufficient = false;
  if (input.services.length === 0) {
    histInsufficient = true;
    histNotes.push(
      t(locale, "Nema istorije servisa", "No service history"),
    );
  } else {
    let score = 40 + Math.min(40, input.services.length * 8);
    const verified = input.services.filter((s) =>
      ["verified", "workshop_verified"].includes(s.verificationStatus),
    ).length;
    if (verified > 0) {
      score += Math.min(20, verified * 5);
      histNotes.push(
        t(
          locale,
          `${verified} verifikovanih zapisa`,
          `${verified} verified record(s)`,
        ),
      );
    } else {
      histNotes.push(
        t(
          locale,
          "Istorija je korisnički uneta (nije workshop-verifikovana)",
          "History is user-provided (not workshop-verified)",
        ),
      );
    }
    histScore = clamp(score);
  }
  categories.push({
    id: "serviceHistory",
    score: histScore,
    insufficient: histInsufficient,
    weight: 25,
    labelKey: "serviceHistory",
    notes: histNotes,
  });

  // --- Diagnostics (DTC / faults) ---
  const diagNotes: string[] = [];
  const active = input.faults.filter((f) => f.status === "active");
  const activeDtc = active.filter((f) => f.kind === "dtc");
  let diagScore: number | null = null;
  let diagInsufficient = false;
  if (input.faults.length === 0) {
    // No DTC logged ≠ healthy — insufficient for this category.
    diagInsufficient = true;
    diagNotes.push(
      t(
        locale,
        "Nema DTC / dijagnostičkih zapisa — nedovoljno podataka",
        "No DTC / diagnostic records — insufficient data",
      ),
    );
  } else if (active.length === 0) {
    diagScore = 92;
    diagNotes.push(
      t(locale, "Nema aktivnih dijagnostičkih problema", "No active diagnostic issues"),
    );
  } else {
    let score = 70;
    for (const f of active) {
      const sev = (f.severity || "").toLowerCase();
      if (sev === "critical" || sev === "high") score -= 22;
      else if (sev === "medium") score -= 12;
      else score -= 8;
    }
    diagScore = clamp(score);
    diagNotes.push(
      t(
        locale,
        `${active.length} aktivnih problema (${activeDtc.length} DTC)`,
        `${active.length} active issue(s) (${activeDtc.length} DTC)`,
      ),
    );
  }
  categories.push({
    id: "diagnostics",
    score: diagScore,
    insufficient: diagInsufficient,
    weight: 25,
    labelKey: "diagnostics",
    notes: diagNotes,
  });

  // --- Documentation ---
  const docNotes: string[] = [];
  let docScore: number | null = null;
  let docInsufficient = false;
  if (input.documentsCount === 0) {
    docInsufficient = true;
    docNotes.push(
      t(locale, "Nema dokumenata u trezoru", "No documents in vault"),
    );
  } else {
    docScore = clamp(50 + Math.min(50, input.documentsCount * 10));
    docNotes.push(
      t(
        locale,
        `${input.documentsCount} dokumenata sačuvano`,
        `${input.documentsCount} document(s) stored`,
      ),
    );
  }
  categories.push({
    id: "documentation",
    score: docScore,
    insufficient: docInsufficient,
    weight: 10,
    labelKey: "documentation",
    notes: docNotes,
  });

  // --- Mileage reasonableness (age vs km) ---
  const mileNotes: string[] = [];
  const age = Math.max(0, new Date().getFullYear() - input.year);
  const expected = Math.max(1, age) * 15_000;
  const ratio = input.currentKm / expected;
  let mileScore = 80;
  if (ratio > 2.2) {
    mileScore = 45;
    mileNotes.push(
      t(locale, "Kilometraža znatno iznad proseka za starost", "Mileage well above average for age"),
    );
  } else if (ratio > 1.5) {
    mileScore = 65;
    mileNotes.push(
      t(locale, "Kilometraža iznad proseka za starost", "Mileage above average for age"),
    );
  } else if (ratio < 0.35 && age >= 3) {
    mileScore = 70;
    mileNotes.push(
      t(
        locale,
        "Niska kilometraža za starost — proverite konzistentnost zapisa",
        "Low mileage for age — verify record consistency",
      ),
    );
  } else {
    mileNotes.push(
      t(locale, "Kilometraža u očekivanom opsegu", "Mileage within expected range"),
    );
  }
  categories.push({
    id: "mileage",
    score: clamp(mileScore),
    insufficient: false,
    weight: 10,
    labelKey: "mileage",
    notes: mileNotes,
  });

  const usable = categories.filter((c) => !c.insufficient && c.score != null);
  let total: number | null = null;
  if (usable.length === 0) {
    total = null;
  } else {
    const weightSum = usable.reduce((s, c) => s + c.weight, 0);
    total = clamp(
      usable.reduce((s, c) => s + (c.score as number) * c.weight, 0) / weightSum,
    );
  }

  let status: VehicleHealthScore["status"] = "unknown";
  if (total != null) {
    if (total >= 80) status = "good";
    else if (total >= 65) status = "fair";
    else if (total >= 45) status = "attention";
    else status = "critical";
  }

  const summary = buildSummary(locale, total, status, categories);

  return {
    total,
    status,
    categories,
    summary,
    dataProvenance: "computed",
    computedAt: new Date().toISOString(),
  };
}

function buildSummary(
  locale: string | undefined,
  total: number | null,
  status: VehicleHealthScore["status"],
  categories: HealthCategory[],
): string {
  if (total == null) {
    return t(
      locale,
      "Nedovoljno podataka za pouzdan Health Score. Dodajte servise, dokumente ili dijagnostiku.",
      "Insufficient data for a reliable Health Score. Add services, documents, or diagnostics.",
    );
  }
  const issues = categories
    .filter((c) => !c.insufficient && c.score != null && c.score < 70)
    .map((c) => c.notes[0])
    .filter(Boolean);
  if (status === "good") {
    return t(
      locale,
      "Vozilo je generalno dobro održavano na osnovu dostupnih zapisa.",
      "Your vehicle looks generally well maintained based on available records.",
    );
  }
  if (issues.length) {
    return t(
      locale,
      `Score ${total}/100. Faktori koji smanjuju ocenu: ${issues.slice(0, 2).join("; ")}.`,
      `Score ${total}/100. Factors lowering the score: ${issues.slice(0, 2).join("; ")}.`,
    );
  }
  return t(
    locale,
    `Score ${total}/100 na osnovu dostupnih zapisa.`,
    `Score ${total}/100 based on available records.`,
  );
}
