import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector`);

  const ford = await prisma.manufacturer.upsert({
    where: { name: "Ford" },
    update: {},
    create: { name: "Ford", country: "USA" },
  });

  const focus = await prisma.model.upsert({
    where: { manufacturerId_name: { manufacturerId: ford.id, name: "Focus" } },
    update: {},
    create: { manufacturerId: ford.id, name: "Focus" },
  });

  let gen = await prisma.generation.findFirst({
    where: { modelId: focus.id, name: "MK3" },
  });
  if (!gen) {
    gen = await prisma.generation.create({
      data: {
        modelId: focus.id,
        name: "MK3",
        yearFrom: 2011,
        yearTo: 2018,
      },
    });
  }

  let engine = await prisma.engineVariant.findFirst({
    where: { generationId: gen.id, code: "1.5 EcoBoost" },
  });
  if (!engine) {
    engine = await prisma.engineVariant.create({
      data: {
        generationId: gen.id,
        code: "1.5 EcoBoost",
        fuelType: "petrol",
        displacementCc: 1498,
        powerHp: 150,
      },
    });
  }

  await prisma.vinPrefix.upsert({
    where: { prefix: "WF0" },
    update: {},
    create: {
      manufacturerId: ford.id,
      prefix: "WF0",
      description: "Ford Europe",
    },
  });

  const ecuCount = await prisma.ecuModule.count({
    where: { engineVariantId: engine.id, name: "PCM" },
  });
  if (ecuCount === 0) {
    await prisma.ecuModule.create({
      data: {
        engineVariantId: engine.id,
        name: "PCM",
        protocol: "CAN",
        description: "Powertrain Control Module",
      },
    });
  }

  const p0299 = await prisma.obdDtc.upsert({
    where: { code: "P0299" },
    update: {},
    create: {
      code: "P0299",
      titleEn: "Turbocharger/Supercharger Underboost",
      titleSr: "Nedovoljan pritisak turba / kompresora",
      meaningEn:
        "The PCM detected boost pressure below the expected range for current operating conditions.",
      meaningSr:
        "PCM je detektovao pritisak boost-a ispod očekivanog opsega za trenutne uslove rada.",
      system: "powertrain",
      urgency: "MEDIUM",
      symptoms: {
        create: [
          { description: "Loss of power under load", language: "en" },
          { description: "Gubitak snage pod opterećenjem", language: "sr" },
          { description: "Whistle or whoosh from intake", language: "en" },
        ],
      },
      causes: {
        create: [
          { description: "Boost leak (hoses, intercooler)", likelihood: 80, language: "en" },
          { description: "Curenje boost creva / interkulera", likelihood: 80, language: "sr" },
          { description: "Faulty wastegate / diverter valve", likelihood: 60, language: "en" },
          { description: "MAP / boost sensor fault", likelihood: 40, language: "en" },
        ],
      },
      procedures: {
        create: [
          {
            title: "Boost leak smoke test",
            steps:
              "1) Inspect charge pipes\n2) Smoke-test intake tract\n3) Check wastegate actuator travel\n4) Verify MAP sensor live data",
            difficulty: "MEDIUM",
            estimatedMinutes: 90,
            estimatedCostMin: 50,
            estimatedCostMax: 400,
            currency: "EUR",
            language: "en",
            partNumbers: {
              create: [
                {
                  oemNumber: "OV6Z-6K775-A",
                  name: "Charge pipe hose (example)",
                  manufacturerHint: "Ford",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.obdDtc.upsert({
    where: { code: "P0420" },
    update: {},
    create: {
      code: "P0420",
      titleEn: "Catalyst System Efficiency Below Threshold (Bank 1)",
      titleSr: "Efikasnost katalizatora ispod praga (Bank 1)",
      meaningEn: "Downstream O2 activity suggests catalytic converter efficiency is low.",
      meaningSr: "Zadnji O2 senzor ukazuje na nisku efikasnost katalizatora.",
      system: "emissions",
      urgency: "MEDIUM",
    },
  });

  const intervalCount = await prisma.maintenanceInterval.count({
    where: { generationId: gen.id },
  });
  if (intervalCount === 0) {
    await prisma.maintenanceInterval.createMany({
      data: [
        {
          generationId: gen.id,
          engineVariantId: engine.id,
          title: "Engine oil & filter",
          intervalKm: 15000,
          intervalMonths: 12,
          description: "Use Ford WSS-M2C948-B / 5W-20 where specified.",
          language: "en",
        },
        {
          generationId: gen.id,
          engineVariantId: engine.id,
          title: "Ulje i filter motora",
          intervalKm: 15000,
          intervalMonths: 12,
          description: "Koristiti specifikaciju Ford WSS-M2C948-B / 5W-20 gde je propisano.",
          language: "sr",
        },
        {
          generationId: gen.id,
          title: "Spark plugs",
          intervalKm: 60000,
          intervalMonths: 48,
          description: "Replace iridium plugs per schedule.",
          language: "en",
        },
      ],
    });
  }

  const fluidCount = await prisma.fluidSpecification.count({
    where: { engineVariantId: engine.id },
  });
  if (fluidCount === 0) {
    await prisma.fluidSpecification.create({
      data: {
        engineVariantId: engine.id,
        fluidType: "engine_oil",
        specification: "WSS-M2C948-B 5W-20",
        capacityLiters: 4.1,
      },
    });
  }

  const failureCount = await prisma.knownFailure.count({
    where: { generationId: gen.id },
  });
  if (failureCount === 0) {
    await prisma.knownFailure.create({
      data: {
        generationId: gen.id,
        engineVariantId: engine.id,
        title: "Wet-belt / timing concerns (EcoBoost family)",
        description:
          "Some EcoBoost engines are sensitive to oil quality and interval adherence. Follow oil spec strictly.",
        mileageFromKm: 80000,
        urgency: "MEDIUM",
        language: "en",
      },
    });
  }

  await prisma.technicalServiceBulletin.upsert({
    where: {
      manufacturerId_bulletinNumber: {
        manufacturerId: ford.id,
        bulletinNumber: "TSB-EXAMPLE-0299",
      },
    },
    update: {},
    create: {
      manufacturerId: ford.id,
      bulletinNumber: "TSB-EXAMPLE-0299",
      title: "Intermittent underboost diagnosis",
      summary: "Check charge pipe clamps and diverter valve before turbo replacement.",
      publishedAt: new Date("2016-06-01"),
      appliesFromYear: 2012,
      appliesToYear: 2018,
    },
  });

  await prisma.recall.upsert({
    where: {
      manufacturerId_recallNumber: {
        manufacturerId: ford.id,
        recallNumber: "RECALL-EXAMPLE-001",
      },
    },
    update: {},
    create: {
      manufacturerId: ford.id,
      recallNumber: "RECALL-EXAMPLE-001",
      title: "Example door latch recall",
      summary: "Placeholder recall row for schema demonstration.",
      severity: "HIGH",
      publishedAt: new Date("2017-01-15"),
    },
  });

  const existingDoc = await prisma.document.findFirst({
    where: { fileName: "p0299.md" },
  });
  const doc =
    existingDoc ??
    (await prisma.document.create({
      data: {
        title: "P0299 diagnostic notes",
        sourceType: "MARKDOWN",
        language: "en",
        fileName: "p0299.md",
        chunks: {
          create: [
            {
              chunkIndex: 0,
              content:
                "P0299 Turbo Underboost: verify boost leaks first (intercooler hoses, charge pipes). Check wastegate actuator and diverter/bypass valve. Confirm MAP sensor plausibility against commanded boost. Do not replace turbo until leaks are ruled out.",
              tokenCount: 60,
            },
          ],
        },
      },
    }));

  console.log("Seed complete", { ford: ford.id, p0299: p0299.code, doc: doc.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
