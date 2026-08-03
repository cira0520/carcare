/** Factory helpers for building structured OBD DTC entries */

const SYSTEMS = {
  fuel: "fuel",
  ignition: "ignition",
  emissions: "emissions",
  powertrain: "powertrain",
  body: "body",
  chassis: "chassis",
  network: "network",
  transmission: "transmission",
  cooling: "cooling",
  electrical: "electrical",
};

export function makeDtc({
  code,
  titleEn,
  titleSr,
  meaningEn,
  meaningSr,
  system,
  urgency = "MEDIUM",
  symptomsEn = [],
  symptomsSr = [],
  causesEn = [],
  causesSr = [],
  diagnosticStepsEn = [],
  diagnosticStepsSr = [],
  procedures = [],
}) {
  const symptoms = [];
  for (const s of symptomsEn) symptoms.push({ description: s, language: "en" });
  for (const s of symptomsSr) symptoms.push({ description: s, language: "sr" });

  const causes = [];
  causesEn.forEach((c, i) => {
    const likelihood = c.likelihood ?? Math.max(30, 90 - i * 15);
    causes.push({
      description: typeof c === "string" ? c : c.description,
      likelihood: typeof c === "string" ? likelihood : (c.likelihood ?? likelihood),
      language: "en",
    });
  });
  causesSr.forEach((c, i) => {
    const likelihood = c.likelihood ?? Math.max(30, 85 - i * 15);
    causes.push({
      description: typeof c === "string" ? c : c.description,
      likelihood: typeof c === "string" ? likelihood : (c.likelihood ?? likelihood),
      language: "sr",
    });
  });

  const diagnosticSteps = [];
  diagnosticStepsEn.forEach((instruction, i) => {
    diagnosticSteps.push({ order: i + 1, instruction, language: "en" });
  });
  diagnosticStepsSr.forEach((instruction, i) => {
    diagnosticSteps.push({ order: i + 1, instruction, language: "sr" });
  });

  const defaultProcedure = procedures.length
    ? procedures
    : [
        {
          title: `Diagnose ${code}`,
          steps:
            diagnosticStepsEn.length > 0
              ? diagnosticStepsEn.map((s, i) => `${i + 1}) ${s}`).join("\n")
              : `1) Connect OBD-II scanner and confirm ${code}.\n2) Inspect related wiring and connectors.\n3) Test suspected components per service manual.\n4) Clear code and verify repair under load.`,
          difficulty: urgency === "HIGH" ? "HARD" : "MEDIUM",
          estimatedMinutes: urgency === "HIGH" ? 120 : 60,
          estimatedCostMin: 50,
          estimatedCostMax: urgency === "HIGH" ? 800 : 400,
          currency: "EUR",
          language: "en",
          partNumbers: [],
        },
      ];

  return {
    code: code.toUpperCase(),
    titleEn,
    titleSr: titleSr ?? titleEn,
    meaningEn,
    meaningSr: meaningSr ?? meaningEn,
    system,
    urgency,
    symptoms,
    causes,
    diagnosticSteps,
    procedures: defaultProcedure,
  };
}

export function makeSkeleton(code, titleEn, meaningEn, system, urgency = "MEDIUM") {
  return { code: code.toUpperCase(), titleEn, meaningEn, system, urgency };
}

export { SYSTEMS };
