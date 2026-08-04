import { makeDtc, makeSkeleton, SYSTEMS } from "./dtc-factory.mjs";

/** Common symptom/cause/diagnostic templates reused across similar codes */
const MISFIRE_SYMPTOMS_EN = [
  "Check engine light illuminated",
  "Rough idle or engine vibration",
  "Loss of power under acceleration",
  "Increased fuel consumption",
];
const MISFIRE_SYMPTOMS_SR = [
  "Upaljena lampica motora",
  "Neravnomeran rad motora na leru",
  "Gubitak snage pri ubrzanju",
  "Povećana potrošnja goriva",
];
const MISFIRE_CAUSES_EN = [
  { description: "Worn spark plugs or ignition coils", likelihood: 85 },
  { description: "Vacuum leak affecting cylinder", likelihood: 60 },
  { description: "Low compression in affected cylinder", likelihood: 45 },
  { description: "Faulty fuel injector", likelihood: 55 },
];
const MISFIRE_CAUSES_SR = [
  { description: "Istrošene svećice ili bobine paljenja", likelihood: 85 },
  { description: "Curenje vazduha u cilindru", likelihood: 60 },
  { description: "Nizak pritisak kompresije", likelihood: 45 },
  { description: "Neispravan brizgaljka goriva", likelihood: 55 },
];
const MISFIRE_STEPS_EN = [
  "Read freeze-frame data and note RPM/load when misfire occurred",
  "Inspect spark plugs and ignition coils on affected cylinder(s)",
  "Perform cylinder balance or power balance test",
  "Check fuel injector operation and compression",
  "Replace faulty components and clear codes; road test",
];

const O2_SYMPTOMS_EN = [
  "Check engine light on",
  "Poor fuel economy",
  "Failed emissions test",
  "Rough idle in some cases",
];
const O2_SYMPTOMS_SR = [
  "Upaljena lampica motora",
  "Loša ekonomičnost goriva",
  "Pad na emisionom testu",
  "Ponekad neravnomeran rad na leru",
];
const O2_CAUSES_EN = [
  { description: "Failed or aging oxygen sensor", likelihood: 80 },
  { description: "Exhaust leak before sensor", likelihood: 55 },
  { description: "Wiring or connector fault", likelihood: 50 },
  { description: "Rich/lean condition causing sensor reading", likelihood: 40 },
];
const O2_STEPS_EN = [
  "Monitor O2 sensor voltage/response with scan tool",
  "Inspect sensor wiring harness and connector",
  "Check for exhaust leaks upstream of sensor",
  "Compare upstream vs downstream sensors if applicable",
  "Replace sensor if sluggish or out of range; verify catalyst if P0420/P0430 related",
];

const FUEL_TRIM_SYMPTOMS_EN = [
  "Check engine light",
  "Rough idle",
  "Hesitation on acceleration",
  "Black or white exhaust smoke",
];
const FUEL_TRIM_CAUSES_EN = [
  { description: "Vacuum leak (lean codes)", likelihood: 75 },
  { description: "Dirty or failing MAF sensor", likelihood: 70 },
  { description: "Fuel pressure regulator or pump issue", likelihood: 55 },
  { description: "Leaking or clogged fuel injectors", likelihood: 50 },
];

const EVAP_SYMPTOMS_EN = [
  "Check engine light",
  "Fuel odor near vehicle",
  "Difficulty filling fuel tank (gurgling)",
];
const EVAP_CAUSES_EN = [
  { description: "Loose, damaged, or missing gas cap", likelihood: 80 },
  { description: "Cracked EVAP hose or purge valve", likelihood: 65 },
  { description: "Failed charcoal canister", likelihood: 40 },
  { description: "Leak in fuel tank or filler neck", likelihood: 35 },
];

/** Hand-crafted high-value P0xxx codes */
const HAND_CRAFTED = [
  makeDtc({
    code: "P0000",
    titleEn: "No Fault (Reserved)",
    titleSr: "Bez greške (rezervisano)",
    meaningEn: "Reserved code; not used on most vehicles. May appear during ECU self-test.",
    meaningSr: "Rezervisan kod; retko se koristi. Može se pojaviti tokom samotestiranja ECU-a.",
    system: SYSTEMS.powertrain,
    urgency: "LOW",
    symptomsEn: ["Usually no symptoms"],
    symptomsSr: ["Obično nema simptoma"],
    causesEn: [{ description: "Not an active fault", likelihood: 95 }],
    diagnosticStepsEn: ["No action required unless accompanied by other codes"],
  }),
  makeDtc({
    code: "P0010",
    titleEn: "Intake Camshaft Position Actuator Circuit (Bank 1)",
    titleSr: "Kolo aktuatora položaja radilice usisnog voda (Bank 1)",
    meaningEn: "ECU detected an electrical fault in the variable valve timing solenoid for bank 1 intake camshaft.",
    meaningSr: "ECU je detektovao električnu grešku u solenoidu promenljivog vremena ventila za usisnu radilicu bank 1.",
    system: SYSTEMS.powertrain,
    urgency: "MEDIUM",
    symptomsEn: ["Check engine light", "Rough idle", "Reduced power", "Rattling from engine at startup"],
    symptomsSr: ["Lampica motora", "Neravnomeran ler", "Smanjena snaga", "Zveckanje motora pri paljenju"],
    causesEn: [
      { description: "Failed VVT solenoid/oil control valve", likelihood: 75 },
      { description: "Low or dirty engine oil", likelihood: 60 },
      { description: "Wiring short or open circuit", likelihood: 50 },
    ],
    diagnosticStepsEn: [
      "Verify engine oil level and condition",
      "Command VVT solenoid on/off with scan tool",
      "Measure solenoid resistance per spec",
      "Inspect connector pins for corrosion",
    ],
    procedures: [
      {
        title: "Replace VVT solenoid Bank 1 intake",
        steps:
          "1) Disconnect battery.\n2) Locate intake VVT solenoid on cylinder head.\n3) Disconnect electrical connector.\n4) Remove solenoid and replace O-ring.\n5) Install new solenoid, torque fasteners.\n6) Reconnect battery, clear codes, road test.",
        difficulty: "MEDIUM",
        estimatedMinutes: 90,
        estimatedCostMin: 80,
        estimatedCostMax: 350,
        currency: "EUR",
        language: "en",
        partNumbers: [{ oemNumber: "VVT-SOL-B1", name: "VVT Oil Control Valve", manufacturerHint: "Generic" }],
      },
    ],
  }),
  makeDtc({
    code: "P0011",
    titleEn: "Intake Camshaft Position Timing Over-Advanced (Bank 1)",
    titleSr: "Vreme usisne radilice previše napredno (Bank 1)",
    meaningEn: "Camshaft timing is more advanced than the ECU commanded, often due to oil flow or solenoid issues.",
    meaningSr: "Vreme radilice je naprednije nego što ECU komanduje, često zbog protoka ulja ili solenoida.",
    system: SYSTEMS.powertrain,
    urgency: "MEDIUM",
    symptomsEn: ["Check engine light", "Hard start", "Rough idle", "Engine knock/rattle"],
    symptomsSr: ["Lampica motora", "Teško paljenje", "Neravnomeran ler", "Kucanje motora"],
    causesEn: [
      { description: "Sludged oil blocking VVT passages", likelihood: 70 },
      { description: "Stuck VVT actuator", likelihood: 65 },
      { description: "Timing chain stretch", likelihood: 45 },
    ],
    diagnosticStepsEn: [
      "Check oil level and service history",
      "Monitor cam/crank correlation with scan tool",
      "Inspect VVT solenoid operation",
      "Consider timing chain inspection if mileage is high",
    ],
  }),
  makeDtc({
    code: "P0012",
    titleEn: "Intake Camshaft Position Timing Over-Retarded (Bank 1)",
    titleSr: "Vreme usisne radilice previše zaostalo (Bank 1)",
    meaningEn: "Intake cam timing is retarded beyond calibrated limits on bank 1.",
    meaningSr: "Vreme usisne radilice je zaostalo van kalibrisanih granica na bank 1.",
    system: SYSTEMS.powertrain,
    urgency: "MEDIUM",
    symptomsEn: ["Reduced power", "Poor fuel economy", "Check engine light"],
    symptomsSr: ["Smanjena snaga", "Loša potrošnja", "Lampica motora"],
    causesEn: [
      { description: "Faulty VVT solenoid", likelihood: 70 },
      { description: "Timing chain/belt wear", likelihood: 55 },
      { description: "Low oil pressure", likelihood: 40 },
    ],
    diagnosticStepsEn: ["Monitor VVT duty cycle", "Oil pressure test", "Inspect timing components"],
  }),
  makeDtc({
    code: "P0016",
    titleEn: "Crankshaft/Camshaft Position Correlation (Bank 1 Sensor A)",
    titleSr: "Korelacija položaja radilice i kolenaste osovine (Bank 1 Senzor A)",
    meaningEn: "ECU detects mismatch between crankshaft and camshaft position signals, indicating possible timing jump.",
    meaningSr: "ECU detektuje neslaganje signala kolenaste i radilice, što ukazuje na mogući skok vremena.",
    system: SYSTEMS.powertrain,
    urgency: "HIGH",
    symptomsEn: ["No start or hard start", "Rough running", "Rattling noise", "Check engine light"],
    symptomsSr: ["Ne pali ili teško pali", "Nestabilan rad", "Zveckanje", "Lampica motora"],
    causesEn: [
      { description: "Stretched or jumped timing chain/belt", likelihood: 80 },
      { description: "Faulty cam or crank sensor", likelihood: 50 },
      { description: "Worn timing chain guides/tensioner", likelihood: 60 },
    ],
    diagnosticStepsEn: [
      "Read cam/crank correlation PIDs",
      "Visual inspection of timing marks",
      "Check sensor signals with scope",
      "Inspect chain/belt tensioner",
    ],
    procedures: [
      {
        title: "Timing chain inspection and replacement",
        steps:
          "1) Confirm correlation error with scan tool.\n2) Remove timing cover.\n3) Verify timing mark alignment.\n4) Replace chain, guides, tensioner as needed.\n5) Reassemble and relearn cam/crank if required.",
        difficulty: "EXPERT",
        estimatedMinutes: 480,
        estimatedCostMin: 400,
        estimatedCostMax: 1500,
        currency: "EUR",
        language: "en",
        partNumbers: [{ oemNumber: "TIMING-KIT", name: "Timing Chain Kit", manufacturerHint: "Generic" }],
      },
    ],
  }),
  makeDtc({
    code: "P0017",
    titleEn: "Crankshaft/Camshaft Position Correlation (Bank 1 Sensor B)",
    titleSr: "Korelacija položaja radilice i kolenaste osovine (Bank 1 Senzor B)",
    meaningEn: "Secondary camshaft position does not correlate with crankshaft on bank 1.",
    meaningSr: "Sekundarni položaj radilice se ne slaže sa kolenastom osovinom na bank 1.",
    system: SYSTEMS.powertrain,
    urgency: "HIGH",
    symptomsEn: ["Engine performance issues", "Check engine light", "Possible no-start"],
    symptomsSr: ["Problemi sa performansama", "Lampica motora", "Moguće ne paljenje"],
    causesEn: [
      { description: "Timing component failure", likelihood: 75 },
      { description: "Sensor malfunction", likelihood: 45 },
    ],
    diagnosticStepsEn: ["Scope cam and crank signals", "Inspect exhaust cam VVT system", "Check timing alignment"],
  }),
  makeDtc({
    code: "P0030",
    titleEn: "HO2S Heater Control Circuit (Bank 1 Sensor 1)",
    titleSr: "Kolo grejača HO2S (Bank 1 Senzor 1)",
    meaningEn: "ECU detected a fault in the upstream oxygen sensor heater circuit.",
    meaningSr: "ECU je detektovao grešku u kolu grejača upstream lambda sonde.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: [
      { description: "Failed O2 sensor heater element", likelihood: 80 },
      { description: "Blown fuse or relay", likelihood: 45 },
      { description: "Wiring short/open", likelihood: 55 },
    ],
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0031",
    titleEn: "HO2S Heater Control Circuit Low (Bank 1 Sensor 1)",
    titleSr: "Kolo grejača HO2S nisko (Bank 1 Senzor 1)",
    meaningEn: "Heater circuit voltage is lower than expected for bank 1 sensor 1.",
    meaningSr: "Napon kola grejača je niži od očekivanog za bank 1 senzor 1.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0032",
    titleEn: "HO2S Heater Control Circuit High (Bank 1 Sensor 1)",
    titleSr: "Kolo grejača HO2S visoko (Bank 1 Senzor 1)",
    meaningEn: "Heater circuit voltage is higher than expected.",
    meaningSr: "Napon kola grejača je viši od očekivanog.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0100",
    titleEn: "Mass or Volume Air Flow Circuit Malfunction",
    titleSr: "Kvar kola senzora protoka vazduha",
    meaningEn: "ECU received an implausible signal from the MAF/VAF sensor.",
    meaningSr: "ECU je primio neispravan signal sa MAF/VAF senzora.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: ["Check engine light", "Stalling", "Hesitation", "Poor fuel economy"],
    symptomsSr: ["Lampica motora", "Gašenje", "Oklevanje", "Loša potrošnja"],
    causesEn: [
      { description: "Dirty or failed MAF sensor", likelihood: 80 },
      { description: "Air leak after MAF", likelihood: 55 },
      { description: "Wiring fault", likelihood: 45 },
    ],
    diagnosticStepsEn: [
      "Compare MAF grams/sec to RPM/load",
      "Inspect air filter and intake duct",
      "Clean MAF with appropriate cleaner",
      "Check voltage/frequency at sensor",
    ],
    procedures: [
      {
        title: "MAF sensor cleaning or replacement",
        steps:
          "1) Locate MAF in intake duct.\n2) Disconnect connector.\n3) Remove sensor carefully.\n4) Clean sensing element or install new MAF.\n5) Clear codes and verify fuel trims.",
        difficulty: "EASY",
        estimatedMinutes: 45,
        estimatedCostMin: 15,
        estimatedCostMax: 250,
        currency: "EUR",
        language: "en",
        partNumbers: [{ oemNumber: "MAF-GEN", name: "Mass Air Flow Sensor", manufacturerHint: "Generic" }],
      },
    ],
  }),
  makeDtc({
    code: "P0101",
    titleEn: "Mass or Volume Air Flow Circuit Range/Performance",
    titleSr: "MAF senzor van opsega/performanse",
    meaningEn: "MAF reading is outside expected range for current engine operating conditions.",
    meaningSr: "Očitavanje MAF-a je van očekivanog opsega za trenutne uslove rada.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: ["Rough idle", "Hesitation", "Check engine light"],
    symptomsSr: ["Neravnomeran ler", "Oklevanje", "Lampica motora"],
    causesEn: [
      { description: "Contaminated MAF sensor", likelihood: 75 },
      { description: "Vacuum/intake leak", likelihood: 60 },
      { description: "Clogged air filter", likelihood: 50 },
    ],
    diagnosticStepsEn: ["Log MAF vs MAP at idle and 2500 RPM", "Smoke test intake", "Clean or replace MAF"],
  }),
  makeDtc({
    code: "P0102",
    titleEn: "Mass or Volume Air Flow Circuit Low Input",
    titleSr: "MAF senzor — nizak signal",
    meaningEn: "MAF sensor signal voltage/frequency is below minimum threshold.",
    meaningSr: "Signal MAF senzora je ispod minimalnog praga.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: ["Stalling", "No start possible", "Check engine light"],
    symptomsSr: ["Gašenje", "Moguće ne paljenje", "Lampica motora"],
    causesEn: [
      { description: "Open circuit in MAF wiring", likelihood: 60 },
      { description: "Failed MAF sensor", likelihood: 70 },
    ],
    diagnosticStepsEn: ["Check MAF connector and ground", "Measure sensor output", "Substitute known-good MAF if available"],
  }),
  makeDtc({
    code: "P0103",
    titleEn: "Mass or Volume Air Flow Circuit High Input",
    titleSr: "MAF senzor — visok signal",
    meaningEn: "MAF sensor signal is above maximum threshold.",
    meaningSr: "Signal MAF senzora je iznad maksimalnog praga.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: ["Rich running", "Black smoke", "Check engine light"],
    symptomsSr: ["Bogata smeša", "Crni dim", "Lampica motora"],
    causesEn: [
      { description: "Short to power in MAF circuit", likelihood: 55 },
      { description: "Internally failed MAF", likelihood: 65 },
    ],
    diagnosticStepsEn: ["Inspect harness for chafing", "Scope MAF signal", "Replace MAF if faulty"],
  }),
  makeDtc({
    code: "P0110",
    titleEn: "Intake Air Temperature Circuit Malfunction",
    titleSr: "Kvar kola senzora temperature usisnog vazduha",
    meaningEn: "IAT sensor circuit signal is out of range or missing.",
    meaningSr: "Signal IAT senzora je van opsega ili nedostaje.",
    system: SYSTEMS.fuel,
    urgency: "LOW",
    symptomsEn: ["Check engine light", "Possible poor cold-start behavior"],
    symptomsSr: ["Lampica motora", "Loše hladno paljenje"],
    causesEn: [
      { description: "Failed IAT sensor (often integrated in MAF)", likelihood: 75 },
      { description: "Wiring fault", likelihood: 45 },
    ],
    diagnosticStepsEn: ["Read IAT PID vs ambient", "Check resistance vs temperature chart", "Inspect connector"],
  }),
  makeDtc({
    code: "P0113",
    titleEn: "Intake Air Temperature Circuit High Input",
    titleSr: "IAT senzor — visok signal",
    meaningEn: "IAT sensor reports implausibly high temperature.",
    meaningSr: "IAT senzor prijavljuje nerealno visoku temperaturu.",
    system: SYSTEMS.fuel,
    urgency: "LOW",
    symptomsEn: ["Check engine light"],
    symptomsSr: ["Lampica motora"],
    causesEn: [{ description: "Open circuit or failed IAT sensor", likelihood: 80 }],
    diagnosticStepsEn: ["Measure sensor resistance", "Check 5V reference and ground"],
  }),
  makeDtc({
    code: "P0120",
    titleEn: "Throttle/Pedal Position Sensor Circuit Malfunction",
    titleSr: "Kvar kola senzora položaja papučice gasa",
    meaningEn: "TPS or accelerator pedal position sensor circuit is faulty.",
    meaningSr: "Kolo TPS ili APP senzora je neispravno.",
    system: SYSTEMS.fuel,
    urgency: "HIGH",
    symptomsEn: ["Reduced power / limp mode", "Idle surge", "Check engine light"],
    symptomsSr: ["Smanjena snaga / limp", "Nestabilan ler", "Lampica motora"],
    causesEn: [
      { description: "Worn TPS or dual APP sensors", likelihood: 70 },
      { description: "Corroded connector", likelihood: 50 },
    ],
    diagnosticStepsEn: ["Log TPS voltage sweep 0-100%", "Compare APP sensor correlation", "Inspect throttle body"],
  }),
  makeDtc({
    code: "P0128",
    titleEn: "Coolant Thermostat (Coolant Temperature Below Thermostat Regulating Temperature)",
    titleSr: "Termostat rashladne tečnosti — motor se ne zagreva dovoljno",
    meaningEn: "Engine is not reaching operating temperature in expected time; thermostat likely stuck open.",
    meaningSr: "Motor ne dostigne radnu temperaturu na vreme; termostat verovatno zaglavljen otvoren.",
    system: SYSTEMS.cooling,
    urgency: "LOW",
    symptomsEn: ["Heater blows lukewarm", "Poor fuel economy", "Check engine light"],
    symptomsSr: ["Grejanje slaba", "Loša potrošnja", "Lampica motora"],
    causesEn: [{ description: "Stuck-open thermostat", likelihood: 85 }],
    diagnosticStepsEn: [
      "Monitor ECT rise time from cold start",
      "Feel upper/lower radiator hoses",
      "Replace thermostat if ECT stays low",
    ],
    procedures: [
      {
        title: "Thermostat replacement",
        steps:
          "1) Drain coolant partially.\n2) Remove thermostat housing.\n3) Install new thermostat and gasket.\n4) Refill coolant and bleed system.\n5) Verify ECT reaches 90°C+.",
        difficulty: "MEDIUM",
        estimatedMinutes: 90,
        estimatedCostMin: 30,
        estimatedCostMax: 150,
        currency: "EUR",
        language: "en",
        partNumbers: [{ oemNumber: "THERM-82C", name: "Engine Coolant Thermostat", manufacturerHint: "Generic" }],
      },
    ],
  }),
  makeDtc({
    code: "P0130",
    titleEn: "O2 Sensor Circuit Malfunction (Bank 1 Sensor 1)",
    titleSr: "Kvar kola O2 senzora (Bank 1 Senzor 1)",
    meaningEn: "Upstream oxygen sensor circuit is not operating correctly.",
    meaningSr: "Upstream lambda sonda ne radi ispravno.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0131",
    titleEn: "O2 Sensor Circuit Low Voltage (Bank 1 Sensor 1)",
    titleSr: "O2 senzor — nizak napon (Bank 1 Senzor 1)",
    meaningEn: "Upstream O2 sensor voltage stuck low, indicating lean condition or sensor failure.",
    meaningSr: "Upstream lambda sonda zaglavljena nisko — siromašna smeša ili kvar senzora.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0132",
    titleEn: "O2 Sensor Circuit High Voltage (Bank 1 Sensor 1)",
    titleSr: "O2 senzor — visok napon (Bank 1 Senzor 1)",
    meaningEn: "Upstream O2 sensor voltage stuck high, indicating rich condition or sensor failure.",
    meaningSr: "Upstream lambda sonda zaglavljena visoko — bogata smeša ili kvar senzora.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0133",
    titleEn: "O2 Sensor Slow Response (Bank 1 Sensor 1)",
    titleSr: "O2 senzor — spor odgovor (Bank 1 Senzor 1)",
    meaningEn: "O2 sensor is responding too slowly to mixture changes.",
    meaningSr: "Lambda sonda presporo reaguje na promene smeše.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: [{ description: "Aging contaminated O2 sensor", likelihood: 85 }],
    diagnosticStepsEn: ["Perform O2 response test", "Check for exhaust leaks", "Replace sensor"],
  }),
  makeDtc({
    code: "P0134",
    titleEn: "O2 Sensor Circuit No Activity Detected (Bank 1 Sensor 1)",
    titleSr: "O2 senzor — nema aktivnosti (Bank 1 Senzor 1)",
    meaningEn: "No switching activity detected from upstream O2 sensor.",
    meaningSr: "Nema preklapanja signala sa upstream lambda sonde.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: [
      { description: "Failed O2 sensor", likelihood: 80 },
      { description: "Heater circuit fault", likelihood: 55 },
    ],
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0135",
    titleEn: "O2 Sensor Heater Circuit Malfunction (Bank 1 Sensor 1)",
    titleSr: "Kvar grejača O2 senzora (Bank 1 Senzor 1)",
    meaningEn: "Heater circuit for bank 1 sensor 1 is faulty.",
    meaningSr: "Kolo grejača za bank 1 senzor 1 je neispravno.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0140",
    titleEn: "O2 Sensor Circuit Malfunction (Bank 1 Sensor 2)",
    titleSr: "Kvar kola O2 senzora (Bank 1 Senzor 2)",
    meaningEn: "Downstream oxygen sensor circuit malfunction on bank 1.",
    meaningSr: "Kvar downstream lambda sonde na bank 1.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0141",
    titleEn: "O2 Sensor Heater Circuit Malfunction (Bank 1 Sensor 2)",
    titleSr: "Kvar grejača O2 senzora (Bank 1 Senzor 2)",
    meaningEn: "Downstream O2 sensor heater circuit fault.",
    meaningSr: "Kvar grejača downstream lambda sonde.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0150",
    titleEn: "O2 Sensor Circuit Malfunction (Bank 2 Sensor 1)",
    titleSr: "Kvar kola O2 senzora (Bank 2 Senzor 1)",
    meaningEn: "Upstream O2 sensor circuit fault on bank 2.",
    meaningSr: "Kvar upstream lambda sonde na bank 2.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0160",
    titleEn: "O2 Sensor Circuit Malfunction (Bank 2 Sensor 2)",
    titleSr: "Kvar kola O2 senzora (Bank 2 Senzor 2)",
    meaningEn: "Downstream O2 sensor circuit fault on bank 2.",
    meaningSr: "Kvar downstream lambda sonde na bank 2.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0161",
    titleEn: "O2 Sensor Heater Circuit Malfunction (Bank 2 Sensor 2)",
    titleSr: "Kvar grejača O2 senzora (Bank 2 Senzor 2)",
    meaningEn: "Downstream O2 heater circuit fault bank 2.",
    meaningSr: "Kvar grejača downstream sonde bank 2.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: O2_CAUSES_EN,
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0171",
    titleEn: "System Too Lean (Bank 1)",
    titleSr: "Sistem previše siromašan (Bank 1)",
    meaningEn: "ECU detects too much air or too little fuel on bank 1 (long-term fuel trim elevated).",
    meaningSr: "ECU detektuje previše vazduha ili premalo goriva na bank 1.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: FUEL_TRIM_SYMPTOMS_EN,
    symptomsSr: ["Lampica motora", "Neravnomeran ler", "Oklevanje"],
    causesEn: FUEL_TRIM_CAUSES_EN,
    causesSr: [
      { description: "Curenje vazduha (siromašni kodovi)", likelihood: 75 },
      { description: "Zagađen MAF senzor", likelihood: 70 },
      { description: "Problem pritiska goriva", likelihood: 55 },
    ],
    diagnosticStepsEn: [
      "Review STFT/LTFT at idle and load",
      "Smoke test intake for vacuum leaks",
      "Check fuel pressure and MAF readings",
      "Inspect PCV and intake gaskets",
    ],
    procedures: [
      {
        title: "Vacuum leak diagnosis and repair",
        steps:
          "1) Log fuel trims.\n2) Spray carb cleaner or use smoke machine at intake joints.\n3) Repair cracked hoses or loose clamps.\n4) Clear codes and verify trims near 0%.",
        difficulty: "MEDIUM",
        estimatedMinutes: 90,
        estimatedCostMin: 20,
        estimatedCostMax: 300,
        currency: "EUR",
        language: "en",
        partNumbers: [],
      },
    ],
  }),
  makeDtc({
    code: "P0172",
    titleEn: "System Too Rich (Bank 1)",
    titleSr: "Sistem previše bogat (Bank 1)",
    meaningEn: "Excess fuel relative to air on bank 1.",
    meaningSr: "Previše goriva u odnosu na vazduh na bank 1.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: ["Black exhaust smoke", "Rough idle", "Fuel smell", "Check engine light"],
    symptomsSr: ["Crni dim", "Neravnomeran ler", "Miris goriva", "Lampica motora"],
    causesEn: [
      { description: "Leaking fuel injector", likelihood: 65 },
      { description: "Faulty fuel pressure regulator", likelihood: 55 },
      { description: "Contaminated MAF reading low air", likelihood: 45 },
    ],
    diagnosticStepsEn: ["Check fuel pressure", "Inspect injectors for leak-down", "Review MAF and O2 data"],
  }),
  makeDtc({
    code: "P0174",
    titleEn: "System Too Lean (Bank 2)",
    titleSr: "Sistem previše siromašan (Bank 2)",
    meaningEn: "Lean condition detected on bank 2.",
    meaningSr: "Siromašna smeša detektovana na bank 2.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: FUEL_TRIM_SYMPTOMS_EN,
    symptomsSr: ["Lampica motora", "Neravnomeran ler"],
    causesEn: FUEL_TRIM_CAUSES_EN,
    diagnosticStepsEn: ["Same as P0171 but isolate bank 2 components"],
  }),
  makeDtc({
    code: "P0175",
    titleEn: "System Too Rich (Bank 2)",
    titleSr: "Sistem previše bogat (Bank 2)",
    meaningEn: "Rich condition on bank 2.",
    meaningSr: "Bogata smeša na bank 2.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: ["Black smoke", "Poor economy", "Check engine light"],
    symptomsSr: ["Crni dim", "Loša potrošnja", "Lampica motora"],
    causesEn: [
      { description: "Bank 2 injector leak", likelihood: 65 },
      { description: "Fuel pressure too high", likelihood: 50 },
    ],
    diagnosticStepsEn: ["Isolate bank 2 injectors", "Fuel pressure test"],
  }),
  makeDtc({
    code: "P0200",
    titleEn: "Injector Circuit Malfunction",
    titleSr: "Kvar kola brizgaljki",
    meaningEn: "General injector circuit fault detected.",
    meaningSr: "Opšta greška kola brizgaljki.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: MISFIRE_SYMPTOMS_EN,
    symptomsSr: MISFIRE_SYMPTOMS_SR,
    causesEn: [{ description: "Wiring or injector driver fault", likelihood: 70 }],
    diagnosticStepsEn: ["Check injector resistance", "Noid light test", "Scope injector pulse"],
  }),
  makeDtc({
    code: "P0234",
    titleEn: "Engine Over Boost Condition",
    titleSr: "Prekomerni pritisak turbopunjača",
    meaningEn: "Boost pressure exceeded calibrated maximum; ECU may limit torque.",
    meaningSr: "Pritisak punjenja premašio maksimum; ECU može ograničiti obrtni moment.",
    system: SYSTEMS.powertrain,
    urgency: "HIGH",
    symptomsEn: ["Limp mode", "Check engine light", "Reduced power", "Whooshing noise"],
    symptomsSr: ["Limp režim", "Lampica motora", "Smanjena snaga", "Zviždanje"],
    causesEn: [
      { description: "Stuck wastegate or failed boost solenoid", likelihood: 70 },
      { description: "Boost leak causing erratic control", likelihood: 45 },
      { description: "Modified/tuned overboost", likelihood: 35 },
    ],
    diagnosticStepsEn: [
      "Log requested vs actual boost",
      "Inspect wastegate actuator and vacuum lines",
      "Check intercooler hoses for leaks",
    ],
    procedures: [
      {
        title: "Turbo boost control diagnosis",
        steps:
          "1) Verify boost pressure with scan tool.\n2) Test wastegate actuator movement.\n3) Inspect boost control solenoid.\n4) Replace faulty actuator or solenoid.",
        difficulty: "HARD",
        estimatedMinutes: 180,
        estimatedCostMin: 100,
        estimatedCostMax: 900,
        currency: "EUR",
        language: "en",
        partNumbers: [{ oemNumber: "WG-ACT", name: "Wastegate Actuator", manufacturerHint: "Generic" }],
      },
    ],
  }),
  makeDtc({
    code: "P0299",
    titleEn: "Turbo/Super Charger Underboost",
    titleSr: "Turbo/supercharger — nedovoljno punjenje",
    meaningEn: "Actual boost is below target under load conditions.",
    meaningSr: "Stvarni pritisak punjenja ispod cilja pod opterećenjem.",
    system: SYSTEMS.powertrain,
    urgency: "MEDIUM",
    symptomsEn: ["Lack of power", "Check engine light", "Whistling under boost"],
    symptomsSr: ["Nedostatak snage", "Lampica motora", "Zviždanje"],
    causesEn: [
      { description: "Boost leak in intercooler piping", likelihood: 75 },
      { description: "Failed turbocharger", likelihood: 55 },
      { description: "Stuck wastegate open", likelihood: 50 },
    ],
    diagnosticStepsEn: ["Pressure test intake system", "Inspect turbo shaft play", "Log boost vs RPM"],
  }),
  makeDtc({
    code: "P0300",
    titleEn: "Random/Multiple Cylinder Misfire Detected",
    titleSr: "Detektovan nasumični/višestruki propust paljenja",
    meaningEn: "ECU detected misfires across multiple cylinders without isolating one cylinder.",
    meaningSr: "ECU je detektovao propuste paljenja na više cilindara.",
    system: SYSTEMS.ignition,
    urgency: "HIGH",
    symptomsEn: MISFIRE_SYMPTOMS_EN,
    symptomsSr: MISFIRE_SYMPTOMS_SR,
    causesEn: MISFIRE_CAUSES_EN,
    causesSr: MISFIRE_CAUSES_SR,
    diagnosticStepsEn: MISFIRE_STEPS_EN,
    procedures: [
      {
        title: "Ignition system service for misfire",
        steps:
          "1) Identify misfire counts per cylinder.\n2) Swap coils/plugs between cylinders.\n3) Replace worn spark plugs and faulty coils.\n4) Road test and confirm misfire counts zero.",
        difficulty: "MEDIUM",
        estimatedMinutes: 120,
        estimatedCostMin: 60,
        estimatedCostMax: 500,
        currency: "EUR",
        language: "en",
        partNumbers: [
          { oemNumber: "SP-PLAT", name: "Platinum Spark Plugs (set)", manufacturerHint: "NGK/Bosch" },
          { oemNumber: "IGN-COIL", name: "Ignition Coil", manufacturerHint: "Generic" },
        ],
      },
    ],
  }),
  makeDtc({
    code: "P0420",
    titleEn: "Catalyst System Efficiency Below Threshold (Bank 1)",
    titleSr: "Efikasnost katalizatora ispod praga (Bank 1)",
    meaningEn: "Downstream O2 sensor indicates catalytic converter is not converting efficiently.",
    meaningSr: "Downstream lambda sonda ukazuje na slabu efikasnost katalizatora.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: ["Check engine light", "Failed emissions test", "Possible sulfur smell"],
    symptomsSr: ["Lampica motora", "Pad emisionog testa", "Miris sumpora"],
    causesEn: [
      { description: "Aged or failed catalytic converter", likelihood: 70 },
      { description: "Underlying misfire or rich condition damaging cat", likelihood: 55 },
      { description: "Exhaust leak", likelihood: 35 },
    ],
    diagnosticStepsEn: [
      "Fix any misfire/rich codes first",
      "Compare upstream vs downstream O2 waveforms",
      "Inspect exhaust for leaks",
      "Replace catalyst if confirmed inefficient",
    ],
    procedures: [
      {
        title: "Catalytic converter replacement",
        steps:
          "1) Confirm cat inefficiency with O2 monitor.\n2) Remove exhaust section with catalyst.\n3) Install CARB/Euro compliant replacement.\n4) Clear codes and complete drive cycle.",
        difficulty: "HARD",
        estimatedMinutes: 180,
        estimatedCostMin: 200,
        estimatedCostMax: 1200,
        currency: "EUR",
        language: "en",
        partNumbers: [{ oemNumber: "CAT-UNI", name: "Universal Catalytic Converter", manufacturerHint: "Generic" }],
      },
    ],
  }),
  makeDtc({
    code: "P0430",
    titleEn: "Catalyst System Efficiency Below Threshold (Bank 2)",
    titleSr: "Efikasnost katalizatora ispod praga (Bank 2)",
    meaningEn: "Bank 2 catalyst efficiency below threshold.",
    meaningSr: "Efikasnost katalizatora bank 2 ispod praga.",
    system: SYSTEMS.emissions,
    urgency: "MEDIUM",
    symptomsEn: O2_SYMPTOMS_EN,
    symptomsSr: O2_SYMPTOMS_SR,
    causesEn: [
      { description: "Failed bank 2 catalytic converter", likelihood: 70 },
      { description: "Engine mechanical issue", likelihood: 40 },
    ],
    diagnosticStepsEn: O2_STEPS_EN,
  }),
  makeDtc({
    code: "P0440",
    titleEn: "Evaporative Emission Control System Malfunction",
    titleSr: "Kvar EVAP sistema emisija",
    meaningEn: "General fault in the evaporative emissions system.",
    meaningSr: "Opšta greška u sistemu isparavanja goriva.",
    system: SYSTEMS.emissions,
    urgency: "LOW",
    symptomsEn: EVAP_SYMPTOMS_EN,
    symptomsSr: ["Lampica motora", "Miris goriva"],
    causesEn: EVAP_CAUSES_EN,
    diagnosticStepsEn: ["Inspect gas cap", "Smoke test EVAP lines", "Command purge valve"],
  }),
  makeDtc({
    code: "P0442",
    titleEn: "EVAP System Leak Detected (Small Leak)",
    titleSr: "Curenje u EVAP sistemu (malo curenje)",
    meaningEn: "Small leak detected in evaporative emission system (0.5-1.0 mm equivalent).",
    meaningSr: "Detektovano malo curenje u EVAP sistemu.",
    system: SYSTEMS.emissions,
    urgency: "LOW",
    symptomsEn: EVAP_SYMPTOMS_EN,
    symptomsSr: ["Lampica motora"],
    causesEn: EVAP_CAUSES_EN,
    diagnosticStepsEn: ["Replace gas cap first", "Smoke test charcoal canister and hoses"],
  }),
  makeDtc({
    code: "P0446",
    titleEn: "EVAP Vent Control Circuit Malfunction",
    titleSr: "Kvar kola ventilacije EVAP sistema",
    meaningEn: "Vent solenoid or circuit controlling EVAP canister vent is faulty.",
    meaningSr: "Ventil ili kolo za ventilaciju EVAP rezervoara je neispravno.",
    system: SYSTEMS.emissions,
    urgency: "LOW",
    symptomsEn: ["Check engine light"],
    symptomsSr: ["Lampica motora"],
    causesEn: [{ description: "Failed vent solenoid", likelihood: 70 }],
    diagnosticStepsEn: ["Command vent valve", "Check wiring near fuel tank"],
  }),
  makeDtc({
    code: "P0455",
    titleEn: "EVAP System Leak Detected (Large Leak)",
    titleSr: "Curenje u EVAP sistemu (veliko curenje)",
    meaningEn: "Large leak in EVAP system such as missing cap or disconnected hose.",
    meaningSr: "Veliko curenje u EVAP sistemu — često poklopac rezervoara.",
    system: SYSTEMS.emissions,
    urgency: "LOW",
    symptomsEn: ["Check engine light", "Strong fuel vapor smell"],
    symptomsSr: ["Lampica motora", "Jak miris isparavanja"],
    causesEn: [
      { description: "Missing or loose fuel cap", likelihood: 85 },
      { description: "Disconnected EVAP hose", likelihood: 60 },
    ],
    diagnosticStepsEn: ["Verify gas cap seal", "Visual inspect EVAP hoses at tank"],
  }),
  makeDtc({
    code: "P0456",
    titleEn: "EVAP System Leak Detected (Very Small Leak)",
    titleSr: "Curenje u EVAP sistemu (vrlo malo)",
    meaningEn: "Very small EVAP leak detected; often cap seal or minor hose crack.",
    meaningSr: "Vrlo malo curenje u EVAP sistemu.",
    system: SYSTEMS.emissions,
    urgency: "LOW",
    symptomsEn: ["Check engine light"],
    symptomsSr: ["Lampica motora"],
    causesEn: EVAP_CAUSES_EN,
    diagnosticStepsEn: ["Replace gas cap", "Pinpoint with smoke machine"],
  }),
  makeDtc({
    code: "P0457",
    titleEn: "EVAP System Leak Detected (Fuel Cap Loose/Off)",
    titleSr: "Curenje EVAP — poklopac rezervoara labav/skinut",
    meaningEn: "ECU determined fuel filler cap is loose, missing, or not sealing.",
    meaningSr: "ECU je utvrdio da je poklopac rezervoara labav ili skinut.",
    system: SYSTEMS.emissions,
    urgency: "LOW",
    symptomsEn: ["Check engine light after refueling"],
    symptomsSr: ["Lampica motora posle sipanja"],
    causesEn: [{ description: "Loose or missing gas cap", likelihood: 95 }],
    diagnosticStepsEn: ["Tighten or replace fuel cap", "Clear code and drive cycle"],
  }),
  makeDtc({
    code: "P0500",
    titleEn: "Vehicle Speed Sensor Malfunction",
    titleSr: "Kvar senzora brzine vozila",
    meaningEn: "VSS signal missing or implausible.",
    meaningSr: "Signal senzora brzine nedostaje ili je neispravan.",
    system: SYSTEMS.powertrain,
    urgency: "MEDIUM",
    symptomsEn: ["Speedometer inoperative", "Harsh shifts", "ABS light possible"],
    symptomsSr: ["Brzinomer ne radi", "Grube promene stepena", "Moguća ABS lampica"],
    causesEn: [
      { description: "Failed wheel speed or VSS sensor", likelihood: 70 },
      { description: "Wiring fault", likelihood: 45 },
    ],
    diagnosticStepsEn: ["Read VSS PID vs GPS", "Inspect sensor at transmission or wheel"],
  }),
  makeDtc({
    code: "P0505",
    titleEn: "Idle Control System Malfunction",
    titleSr: "Kvar sistema kontrole ler broja",
    meaningEn: "Idle air control system cannot maintain target idle RPM.",
    meaningSr: "Sistem kontrole ler broja ne održava ciljni obrtaj.",
    system: SYSTEMS.fuel,
    urgency: "MEDIUM",
    symptomsEn: ["Rough or high idle", "Stalling at stops"],
    symptomsSr: ["Neravnomeran ili visok ler", "Gašenje na semaforu"],
    causesEn: [
      { description: "Carboned throttle body", likelihood: 65 },
      { description: "Vacuum leak", likelihood: 55 },
    ],
    diagnosticStepsEn: ["Clean throttle body", "Relearn idle", "Check for vacuum leaks"],
  }),
  makeDtc({
    code: "P0507",
    titleEn: "Idle Control System RPM Higher Than Expected",
    titleSr: "Ler broj viši od očekivanog",
    meaningEn: "Idle speed exceeds calibrated maximum.",
    meaningSr: "Ler broj premašuje maksimum.",
    system: SYSTEMS.fuel,
    urgency: "LOW",
    symptomsEn: ["High idle", "Check engine light"],
    symptomsSr: ["Visok ler", "Lampica motora"],
    causesEn: [{ description: "Vacuum leak or stuck IAC", likelihood: 70 }],
    diagnosticStepsEn: ["Smoke test intake", "Clean throttle bore and IAC passage"],
  }),
  makeDtc({
    code: "P0562",
    titleEn: "System Voltage Low",
    titleSr: "Nizak sistemski napon",
    meaningEn: "ECU detected supply voltage below threshold while running.",
    meaningSr: "ECU je detektovao nizak naponski nivo u radu.",
    system: SYSTEMS.electrical,
    urgency: "MEDIUM",
    symptomsEn: ["Dim lights", "Hard start", "Multiple warning lights"],
    symptomsSr: ["Slaba svetla", "Teško paljenje", "Više lampica"],
    causesEn: [
      { description: "Weak alternator or battery", likelihood: 80 },
      { description: "Poor ground connection", likelihood: 50 },
    ],
    diagnosticStepsEn: ["Load test battery", "Measure alternator output 13.5-14.5V"],
  }),
  makeDtc({
    code: "P0601",
    titleEn: "Internal Control Module Memory Check Sum Error",
    titleSr: "Greška kontrolne memorije ECU",
    meaningEn: "ECU internal memory checksum failure; may require reprogramming or replacement.",
    meaningSr: "Greška kontrolne sume ECU memorije; možda potreban flash ili zamena.",
    system: SYSTEMS.powertrain,
    urgency: "HIGH",
    symptomsEn: ["Various drivability issues", "No start possible"],
    symptomsSr: ["Razni problemi vožnje", "Moguće ne paljenje"],
    causesEn: [
      { description: "Corrupted ECU flash", likelihood: 60 },
      { description: "Voltage spike damage", likelihood: 40 },
    ],
    diagnosticStepsEn: ["Check battery voltage", "Attempt ECU reprogram", "Replace ECU if persistent"],
  }),
  makeDtc({
    code: "P0700",
    titleEn: "Transmission Control System Malfunction",
    titleSr: "Kvar kontrole menjača",
    meaningEn: "MIL requested by transmission control module; read TCM codes for detail.",
    meaningSr: "MIL zahtevan od TCM modula; pročitajte TCM kodove.",
    system: SYSTEMS.transmission,
    urgency: "MEDIUM",
    symptomsEn: ["Transmission slipping", "Harsh shifts", "Check engine light"],
    symptomsSr: ["Proklizavanje menjača", "Grube promene", "Lampica motora"],
    causesEn: [{ description: "Internal transmission fault — see TCM DTCs", likelihood: 70 }],
    diagnosticStepsEn: ["Scan TCM module", "Check transmission fluid level/condition"],
  }),
];

/** Generate per-cylinder misfire codes P0301-P0312 */
function generateMisfireCodes() {
  const codes = [];
  for (let cyl = 1; cyl <= 12; cyl++) {
    const code = `P${(300 + cyl).toString().padStart(4, "0")}`;
    codes.push(
      makeDtc({
        code,
        titleEn: `Cylinder ${cyl} Misfire Detected`,
        titleSr: `Propust paljenja u cilindru ${cyl}`,
        meaningEn: `ECU detected insufficient combustion in cylinder ${cyl}.`,
        meaningSr: `ECU je detektovao nedovoljno sagorevanje u cilindru ${cyl}.`,
        system: SYSTEMS.ignition,
        urgency: cyl <= 4 ? "HIGH" : "MEDIUM",
        symptomsEn: MISFIRE_SYMPTOMS_EN,
        symptomsSr: MISFIRE_SYMPTOMS_SR,
        causesEn: MISFIRE_CAUSES_EN,
        causesSr: MISFIRE_CAUSES_SR,
        diagnosticStepsEn: [
          `Focus diagnosis on cylinder ${cyl}`,
          "Swap coil/plug to adjacent cylinder to see if misfire follows",
          ...MISFIRE_STEPS_EN.slice(1),
        ],
      }),
    );
  }
  return codes;
}

/** Generate injector circuit codes P0201-P0212 */
function generateInjectorCodes() {
  const codes = [];
  for (let cyl = 1; cyl <= 12; cyl++) {
    const code = `P${(200 + cyl).toString().padStart(4, "0")}`;
    codes.push(
      makeDtc({
        code,
        titleEn: `Injector Circuit Malfunction - Cylinder ${cyl}`,
        titleSr: `Kvar kola brizgaljke — cilindar ${cyl}`,
        meaningEn: `Electrical fault detected in fuel injector circuit for cylinder ${cyl}.`,
        meaningSr: `Električna greška u kolu brizgaljke cilindra ${cyl}.`,
        system: SYSTEMS.fuel,
        urgency: "MEDIUM",
        symptomsEn: MISFIRE_SYMPTOMS_EN.slice(0, 3),
        symptomsSr: MISFIRE_SYMPTOMS_SR.slice(0, 3),
        causesEn: [
          { description: `Failed injector cylinder ${cyl}`, likelihood: 70 },
          { description: "Wiring open/short to injector", likelihood: 55 },
        ],
        diagnosticStepsEn: [
          `Measure resistance of cylinder ${cyl} injector`,
          "Noid light test while cranking",
          "Swap injector with another cylinder",
        ],
      }),
    );
  }
  return codes;
}

/** Generate O2 sensor codes for common ranges */
function generateO2Codes() {
  const defs = [
    [131, "O2 Sensor Circuit Low Voltage (Bank 1 Sensor 1)", "O2 senzor nizak napon B1S1"],
    [132, "O2 Sensor Circuit High Voltage (Bank 1 Sensor 1)", "O2 senzor visok napon B1S1"],
    [133, "O2 Sensor Slow Response (Bank 1 Sensor 1)", "O2 spor odgovor B1S1"],
    [134, "O2 Sensor Circuit No Activity (Bank 1 Sensor 1)", "O2 nema aktivnosti B1S1"],
    [136, "O2 Sensor Circuit Malfunction (Bank 1 Sensor 2)", "O2 kvar B1S2"],
    [137, "O2 Sensor Circuit Low Voltage (Bank 1 Sensor 2)", "O2 nizak B1S2"],
    [138, "O2 Sensor Circuit High Voltage (Bank 1 Sensor 2)", "O2 visok B1S2"],
    [139, "O2 Sensor Slow Response (Bank 1 Sensor 2)", "O2 spor B1S2"],
    [141, "O2 Sensor Heater Circuit Malfunction (Bank 1 Sensor 2)", "Grejač O2 B1S2"],
    [151, "O2 Sensor Circuit Low Voltage (Bank 2 Sensor 1)", "O2 nizak B2S1"],
    [152, "O2 Sensor Circuit High Voltage (Bank 2 Sensor 1)", "O2 visok B2S1"],
    [153, "O2 Sensor Slow Response (Bank 2 Sensor 1)", "O2 spor B2S1"],
    [154, "O2 Sensor Circuit No Activity (Bank 2 Sensor 1)", "O2 nema aktivnosti B2S1"],
    [155, "O2 Sensor Heater Circuit Malfunction (Bank 2 Sensor 1)", "Grejač O2 B2S1"],
    [156, "O2 Sensor Circuit Malfunction (Bank 2 Sensor 2)", "O2 kvar B2S2"],
    [157, "O2 Sensor Circuit Low Voltage (Bank 2 Sensor 2)", "O2 nizak B2S2"],
    [158, "O2 Sensor Circuit High Voltage (Bank 2 Sensor 2)", "O2 visok B2S2"],
    [159, "O2 Sensor Slow Response (Bank 2 Sensor 2)", "O2 spor B2S2"],
  ];
  return defs.map(([num, titleEn, titleSr]) =>
    makeDtc({
      code: `P0${num}`,
      titleEn,
      titleSr,
      meaningEn: `${titleEn}. Monitor sensor voltage, heater, and response.`,
      meaningSr: `${titleSr}. Proveriti napon, grejač i odziv sonde.`,
      system: SYSTEMS.emissions,
      urgency: "MEDIUM",
      symptomsEn: O2_SYMPTOMS_EN,
      symptomsSr: O2_SYMPTOMS_SR,
      causesEn: O2_CAUSES_EN,
      diagnosticStepsEn: O2_STEPS_EN,
    }),
  );
}

/** Generate EVAP codes P0440-P0457 */
function generateEvapCodes() {
  const evapDefs = {
    441: ["EVAP System Incorrect Purge Flow", "EVAP netačan protok purge"],
    443: ["EVAP System Purge Control Valve Circuit Malfunction", "Kvar purge ventila EVAP"],
    444: ["EVAP System Purge Control Valve Circuit Open", "Purge ventil otvoren kolo"],
    445: ["EVAP System Purge Control Valve Circuit Shorted", "Purge ventil kratki spoj"],
    449: ["EVAP System Vent Valve/Solenoid Circuit Malfunction", "Kvar vent solenoida EVAP"],
    450: ["EVAP System Pressure Sensor/Switch Malfunction", "Kvar senzora pritiska EVAP"],
    451: ["EVAP System Pressure Sensor Range/Performance", "EVAP senzor pritiska van opsega"],
    452: ["EVAP System Pressure Sensor Low Input", "EVAP senzor pritiska nizak"],
    453: ["EVAP System Pressure Sensor High Input", "EVAP senzor pritiska visok"],
    454: ["EVAP System Small Leak Detected", "Malo curenje EVAP"],
  };
  return Object.entries(evapDefs).map(([num, [titleEn, titleSr]]) =>
    makeDtc({
      code: `P0${num}`,
      titleEn,
      titleSr,
      meaningEn: `${titleEn} in the evaporative emission control system.`,
      meaningSr: `${titleSr} u EVAP sistemu.`,
      system: SYSTEMS.emissions,
      urgency: "LOW",
      symptomsEn: EVAP_SYMPTOMS_EN,
      symptomsSr: ["Lampica motora", "Miris goriva"],
      causesEn: EVAP_CAUSES_EN,
      diagnosticStepsEn: ["Inspect gas cap and hoses", "Smoke test EVAP system", "Command solenoids with scan tool"],
    }),
  );
}

/** Algorithmic P0xxx entries for common SAE groups not hand-crafted */
const P0_RANGE_TEMPLATES = [
  { start: 1, end: 9, system: SYSTEMS.fuel, title: "Fuel Metering Auxiliary", titleSr: "Pomoćno merenje goriva", urgency: "MEDIUM" },
  { start: 20, end: 29, system: SYSTEMS.fuel, title: "Injector Circuit", titleSr: "Kolo brizgaljke", urgency: "MEDIUM" },
  { start: 40, end: 49, system: SYSTEMS.emissions, title: "Auxiliary Emissions Control", titleSr: "Pomoćna kontrola emisija", urgency: "MEDIUM" },
  { start: 60, end: 69, system: SYSTEMS.powertrain, title: "ECM/PCM Output Circuit", titleSr: "Izlazno kolo ECU", urgency: "HIGH" },
  { start: 80, end: 89, system: SYSTEMS.transmission, title: "Transmission Range Sensor", titleSr: "Senzor opsega menjača", urgency: "MEDIUM" },
  { start: 100, end: 109, system: SYSTEMS.fuel, title: "Air Flow / Intake", titleSr: "Protok vazduha / usis", urgency: "MEDIUM" },
  { start: 110, end: 119, system: SYSTEMS.fuel, title: "Intake Air Temperature", titleSr: "Temperatura usisnog vazduha", urgency: "LOW" },
  { start: 120, end: 129, system: SYSTEMS.fuel, title: "Throttle Position", titleSr: "Položaj papučice", urgency: "MEDIUM" },
  { start: 130, end: 139, system: SYSTEMS.emissions, title: "O2 Sensor Bank 1", titleSr: "O2 senzor bank 1", urgency: "MEDIUM" },
  { start: 140, end: 149, system: SYSTEMS.emissions, title: "O2 Sensor Bank 1 Downstream", titleSr: "O2 downstream bank 1", urgency: "MEDIUM" },
  { start: 150, end: 159, system: SYSTEMS.emissions, title: "O2 Sensor Bank 2", titleSr: "O2 senzor bank 2", urgency: "MEDIUM" },
  { start: 160, end: 169, system: SYSTEMS.emissions, title: "O2 Sensor Bank 2 Downstream", titleSr: "O2 downstream bank 2", urgency: "MEDIUM" },
  { start: 170, end: 179, system: SYSTEMS.fuel, title: "Fuel Trim Bank 1", titleSr: "Korekcija smeše bank 1", urgency: "MEDIUM" },
  { start: 180, end: 189, system: SYSTEMS.fuel, title: "Fuel Trim Bank 2", titleSr: "Korekcija smeše bank 2", urgency: "MEDIUM" },
  { start: 190, end: 199, system: SYSTEMS.fuel, title: "Fuel Pressure / Rail", titleSr: "Pritisak goriva", urgency: "MEDIUM" },
  { start: 210, end: 219, system: SYSTEMS.fuel, title: "Injector Circuit High Side", titleSr: "Brizgaljka visoka strana", urgency: "MEDIUM" },
  { start: 220, end: 229, system: SYSTEMS.fuel, title: "Injector Circuit Low Side", titleSr: "Brizgaljka niska strana", urgency: "MEDIUM" },
  { start: 240, end: 249, system: SYSTEMS.powertrain, title: "Turbo/Supercharger", titleSr: "Turbo/supercharger", urgency: "MEDIUM" },
  { start: 250, end: 259, system: SYSTEMS.powertrain, title: "Turbo Boost Control", titleSr: "Kontrola turbopunjenja", urgency: "MEDIUM" },
  { start: 260, end: 269, system: SYSTEMS.ignition, title: "Ignition Coil Circuit", titleSr: "Kolo bobine paljenja", urgency: "MEDIUM" },
  { start: 270, end: 279, system: SYSTEMS.ignition, title: "Ignition Coil Performance", titleSr: "Performanse bobine", urgency: "MEDIUM" },
  { start: 300, end: 312, system: SYSTEMS.ignition, title: "Misfire", titleSr: "Propust paljenja", urgency: "HIGH" },
  { start: 320, end: 329, system: SYSTEMS.ignition, title: "Knock Sensor", titleSr: "Senzor detonacije", urgency: "MEDIUM" },
  { start: 340, end: 349, system: SYSTEMS.ignition, title: "Camshaft Position", titleSr: "Položaj radilice", urgency: "HIGH" },
  { start: 350, end: 359, system: SYSTEMS.ignition, title: "Crankshaft Position", titleSr: "Položaj kolenaste osovine", urgency: "HIGH" },
  { start: 400, end: 409, system: SYSTEMS.emissions, title: "EGR Flow", titleSr: "EGR protok", urgency: "MEDIUM" },
  { start: 410, end: 419, system: SYSTEMS.emissions, title: "Secondary Air Injection", titleSr: "Sekundarni vazduh", urgency: "LOW" },
  { start: 420, end: 429, system: SYSTEMS.emissions, title: "Catalyst Efficiency", titleSr: "Efikasnost katalizatora", urgency: "MEDIUM" },
  { start: 430, end: 439, system: SYSTEMS.emissions, title: "Catalyst Efficiency Bank 2", titleSr: "Katalizator bank 2", urgency: "MEDIUM" },
  { start: 440, end: 459, system: SYSTEMS.emissions, title: "EVAP System", titleSr: "EVAP sistem", urgency: "LOW" },
  { start: 460, end: 469, system: SYSTEMS.emissions, title: "EVAP Pressure / Vent", titleSr: "EVAP pritisak/vent", urgency: "LOW" },
  { start: 480, end: 489, system: SYSTEMS.emissions, title: "EVAP Leak Detection", titleSr: "Detekcija curenja EVAP", urgency: "LOW" },
  { start: 500, end: 509, system: SYSTEMS.powertrain, title: "Vehicle Speed / Idle", titleSr: "Brzina vozila / ler", urgency: "MEDIUM" },
  { start: 520, end: 529, system: SYSTEMS.fuel, title: "Throttle Actuator", titleSr: "Aktuator papučice", urgency: "MEDIUM" },
  { start: 550, end: 559, system: SYSTEMS.electrical, title: "System Voltage", titleSr: "Sistemski napon", urgency: "MEDIUM" },
  { start: 600, end: 609, system: SYSTEMS.powertrain, title: "ECM/PCM Internal", titleSr: "Interno ECU", urgency: "HIGH" },
  { start: 620, end: 629, system: SYSTEMS.powertrain, title: "ECM/PCM Processor", titleSr: "Procesor ECU", urgency: "HIGH" },
  { start: 650, end: 659, system: SYSTEMS.powertrain, title: "ECM/PCM A/D System", titleSr: "A/D sistem ECU", urgency: "HIGH" },
  { start: 660, end: 669, system: SYSTEMS.sensors ?? "sensors", title: "Sensor Reference Voltage", titleSr: "Referentni napon senzora", urgency: "MEDIUM" },
  { start: 680, end: 689, system: SYSTEMS.transmission, title: "TCM Communication", titleSr: "TCM komunikacija", urgency: "MEDIUM" },
  { start: 700, end: 709, system: SYSTEMS.transmission, title: "Transmission General", titleSr: "Menjač opšte", urgency: "MEDIUM" },
  { start: 710, end: 719, system: SYSTEMS.transmission, title: "Transmission Gear", titleSr: "Stepen prenosa", urgency: "MEDIUM" },
  { start: 720, end: 729, system: SYSTEMS.transmission, title: "Transmission Pressure", titleSr: "Pritisak menjača", urgency: "MEDIUM" },
  { start: 730, end: 739, system: SYSTEMS.transmission, title: "Transmission Ratio", titleSr: "Odnos prenosa", urgency: "MEDIUM" },
  { start: 740, end: 749, system: SYSTEMS.transmission, title: "Transmission Torque Converter", titleSr: "Hidra transformator", urgency: "MEDIUM" },
  { start: 750, end: 759, system: SYSTEMS.transmission, title: "Transmission Solenoid", titleSr: "Solenoid menjača", urgency: "MEDIUM" },
  { start: 760, end: 769, system: SYSTEMS.transmission, title: "Transmission Shift Solenoid", titleSr: "Solenoid za stepen", urgency: "MEDIUM" },
  { start: 770, end: 779, system: SYSTEMS.transmission, title: "Transmission Shaft Speed", titleSr: "Brzina vratila menjača", urgency: "MEDIUM" },
  { start: 780, end: 789, system: SYSTEMS.transmission, title: "Transmission Shift Timing", titleSr: "Vreme prebacivanja", urgency: "MEDIUM" },
];

function generateP0RangeCodes(existingCodes) {
  const existing = new Set(existingCodes.map((d) => d.code));
  const generated = [];

  for (const tmpl of P0_RANGE_TEMPLATES) {
    for (let n = tmpl.start; n <= tmpl.end; n++) {
      const code = `P0${n.toString().padStart(3, "0")}`;
      if (existing.has(code)) continue;
      const sub = n % 10;
      const variant = ["Circuit Malfunction", "Range/Performance", "Low Input", "High Input", "Open Circuit", "Short Circuit", "Intermittent", "Performance", "Incorrect Signal", "Control Circuit"][sub] ?? "Malfunction";
      const variantSr = ["Kvar kola", "Van opsega", "Nizak signal", "Visok signal", "Otvoreno kolo", "Kratki spoj", "Povremeno", "Performanse", "Netačan signal", "Kontrolno kolo"][sub] ?? "Kvar";
      generated.push(
        makeDtc({
          code,
          titleEn: `${tmpl.title} — ${variant} (${code})`,
          titleSr: `${tmpl.titleSr} — ${variantSr} (${code})`,
          meaningEn: `Generic OBD-II definition for ${code}: ${tmpl.title} related ${variant.toLowerCase()}. Verify with manufacturer-specific service information.`,
          meaningSr: `Generička OBD-II definicija za ${code}: ${tmpl.titleSr} — ${variantSr.toLowerCase()}. Proveriti servisnu dokumentaciju proizvođača.`,
          system: tmpl.system,
          urgency: tmpl.urgency,
          symptomsEn: ["Check engine light", "Possible drivability concern depending on subsystem"],
          symptomsSr: ["Lampica motora", "Mogući problemi vožnje zavisno od podsistema"],
          causesEn: [
            { description: "Failed sensor or actuator in subsystem", likelihood: 65 },
            { description: "Wiring or connector fault", likelihood: 55 },
            { description: "ECU software or calibration issue", likelihood: 25 },
          ],
          diagnosticStepsEn: [
            `Confirm ${code} and check for related codes`,
            "Inspect wiring harness and connectors for the subsystem",
            "Test relevant sensors/actuators per service manual",
            "Clear code and verify repair with drive cycle",
          ],
        }),
      );
    }
  }
  return generated;
}

/** Body B0xxx codes */
function generateBodyCodes() {
  const bodySystems = [
    { prefix: "Airbag", prefixSr: "Airbag", base: 1 },
    { prefix: "Seat Belt Pretensioner", prefixSr: "Pretensioner pojasa", base: 11 },
    { prefix: "Body Control Module", prefixSr: "BCM modul", base: 21 },
    { prefix: "Door Ajar Switch", prefixSr: "Prekidač vrata", base: 31 },
    { prefix: "Interior Lighting", prefixSr: "Unutrašnja svetla", base: 41 },
    { prefix: "Power Window", prefixSr: "Električni prozor", base: 51 },
    { prefix: "HVAC Control", prefixSr: "Klima kontrola", base: 61 },
    { prefix: "Instrument Cluster", prefixSr: "Instrument tabla", base: 71 },
  ];
  const codes = [];
  let idx = 0;
  for (const sys of bodySystems) {
    for (let i = 0; i < 5 && idx < 45; i++, idx++) {
      const num = sys.base + i;
      const code = `B0${num.toString().padStart(3, "0")}`;
      codes.push(
        makeDtc({
          code,
          titleEn: `${sys.prefix} Circuit Malfunction (${code})`,
          titleSr: `Kvar kola ${sys.prefixSr} (${code})`,
          meaningEn: `Body system fault in ${sys.prefix.toLowerCase()} circuit.`,
          meaningSr: `Greška karoserijskog sistema u kolu ${sys.prefixSr.toLowerCase()}.`,
          system: SYSTEMS.body,
          urgency: sys.prefix.includes("Airbag") ? "HIGH" : "LOW",
          symptomsEn: sys.prefix.includes("Airbag") ? ["Airbag warning light", "SRS disabled"] : ["Warning indicator", "Feature inoperative"],
          symptomsSr: sys.prefix.includes("Airbag") ? ["Lampica airbaga", "SRS isključen"] : ["Upozorenje", "Funkcija ne radi"],
          causesEn: [
            { description: "Faulty module or actuator", likelihood: 60 },
            { description: "Wiring harness damage", likelihood: 50 },
          ],
          diagnosticStepsEn: ["Scan body module", "Check fuses", "Inspect connectors under seat/carpet if airbag related"],
        }),
      );
    }
  }
  return codes;
}

/** Chassis C0xxx codes */
function generateChassisCodes() {
  const chassisSystems = [
    { prefix: "ABS Wheel Speed Sensor", prefixSr: "ABS senzor brzine točka", base: 1 },
    { prefix: "ABS Pump Motor", prefixSr: "ABS pumpa", base: 11 },
    { prefix: "Steering Angle Sensor", prefixSr: "Senzor ugla upravljača", base: 21 },
    { prefix: "Yaw Rate Sensor", prefixSr: "Senzor žiroskopa", base: 31 },
    { prefix: "Brake Pressure Sensor", prefixSr: "Senzor pritiska kočnica", base: 41 },
    { prefix: "ESP/ESC Module", prefixSr: "ESP/ESC modul", base: 51 },
    { prefix: "Suspension Level Sensor", prefixSr: "Senzor nivoa ogibljenja", base: 61 },
    { prefix: "Parking Brake Actuator", prefixSr: "Aktuator ručne kočnice", base: 71 },
  ];
  const codes = [];
  let idx = 0;
  for (const sys of chassisSystems) {
    for (let i = 0; i < 5 && idx < 45; i++, idx++) {
      const num = sys.base + i;
      const code = `C0${num.toString().padStart(3, "0")}`;
      codes.push(
        makeDtc({
          code,
          titleEn: `${sys.prefix} Circuit (${code})`,
          titleSr: `Kolo ${sys.prefixSr} (${code})`,
          meaningEn: `Chassis/ABS/ESC system fault: ${sys.prefix}.`,
          meaningSr: `Greška šasije/ABS/ESC: ${sys.prefixSr}.`,
          system: SYSTEMS.chassis,
          urgency: sys.prefix.includes("ABS") ? "HIGH" : "MEDIUM",
          symptomsEn: ["ABS/ESP warning light", "Altered braking or stability assist"],
          symptomsSr: ["ABS/ESP lampica", "Promenjeno ponašanje kočnica"],
          causesEn: [
            { description: "Failed wheel speed or steering sensor", likelihood: 65 },
            { description: "Corroded wheel hub tone ring", likelihood: 45 },
            { description: "ABS module internal fault", likelihood: 35 },
          ],
          diagnosticStepsEn: ["Read ABS module codes", "Check sensor resistance and air gap", "Inspect tone rings for damage"],
        }),
      );
    }
  }
  return codes;
}

/** Network U0xxx codes */
function generateNetworkCodes() {
  const networkSystems = [
    { prefix: "CAN Bus Communication", prefixSr: "CAN magistrala", base: 1 },
    { prefix: "Lost Communication with ECM", prefixSr: "Gubitak komunikacije sa ECU", base: 11 },
    { prefix: "Lost Communication with TCM", prefixSr: "Gubitak komunikacije sa TCM", base: 21 },
    { prefix: "Lost Communication with ABS", prefixSr: "Gubitak komunikacije sa ABS", base: 31 },
    { prefix: "Lost Communication with BCM", prefixSr: "Gubitak komunikacije sa BCM", base: 41 },
    { prefix: "Invalid Data from ECM", prefixSr: "Nevažeći podaci sa ECU", base: 51 },
    { prefix: "LIN Bus Error", prefixSr: "LIN magistrala greška", base: 61 },
    { prefix: "Gateway Module", prefixSr: "Gateway modul", base: 71 },
  ];
  const codes = [];
  let idx = 0;
  for (const sys of networkSystems) {
    for (let i = 0; i < 5 && idx < 45; i++, idx++) {
      const num = sys.base + i;
      const code = `U0${num.toString().padStart(3, "0")}`;
      codes.push(
        makeDtc({
          code,
          titleEn: `${sys.prefix} (${code})`,
          titleSr: `${sys.prefixSr} (${code})`,
          meaningEn: `Network/communication fault: ${sys.prefix}.`,
          meaningSr: `Mrežna greška: ${sys.prefixSr}.`,
          system: SYSTEMS.network,
          urgency: "MEDIUM",
          symptomsEn: ["Multiple warning lights", "Intermittent module faults", "Features unavailable"],
          symptomsSr: ["Više lampica", "Povremene greške modula", "Funkcije nedostupne"],
          causesEn: [
            { description: "Loose or corroded CAN connector", likelihood: 55 },
            { description: "Failed control module", likelihood: 45 },
            { description: "Low system voltage", likelihood: 40 },
          ],
          diagnosticStepsEn: [
            "Check battery voltage",
            "Inspect OBD and module connectors",
            "Use CAN bus monitor to detect bus-off",
            "Update module software if available",
          ],
        }),
      );
    }
  }
  return codes;
}

/** Skeleton generation for codes not in detailed set */
function generateSkeletons(detailedCodes, family, rangeStart, rangeEnd, step = 10) {
  const detailed = new Set(detailedCodes.filter((d) => d.code.startsWith(family)).map((d) => d.code));
  const skeletons = [];
  const familySystem = { P: SYSTEMS.powertrain, B: SYSTEMS.body, C: SYSTEMS.chassis, U: SYSTEMS.network }[family[0]];

  for (let n = rangeStart; n <= rangeEnd; n += step) {
    const code = `${family}${n.toString().padStart(4, "0")}`;
    if (detailed.has(code)) continue;
    const group = Math.floor(n / 100);
    skeletons.push(
      makeSkeleton(
        code,
        `${family} Group ${group}xx — Code ${code}`,
        `Skeleton entry for ${code}. Refer to SAE J2012 / manufacturer documentation for full definition.`,
        familySystem,
        family === "P" ? "MEDIUM" : "LOW",
      ),
    );
  }

  // Also add SAE decade boundaries
  for (let decade = Math.ceil(rangeStart / 100) * 100; decade <= rangeEnd; decade += 100) {
    if (decade < rangeStart) continue;
    const code = `${family}${decade.toString().padStart(4, "0")}`;
    if (detailed.has(code) || skeletons.some((s) => s.code === code)) continue;
    skeletons.push(
      makeSkeleton(
        code,
        `${family} x${Math.floor(decade / 100)}00 Series`,
        `Representative code for ${family}0${Math.floor(decade / 100)}xx subsystem range.`,
        familySystem,
        "MEDIUM",
      ),
    );
  }

  return skeletons;
}

export function buildDetailedObdCatalog() {
  const allHandCrafted = [
    ...HAND_CRAFTED,
    ...generateMisfireCodes(),
    ...generateInjectorCodes(),
    ...generateO2Codes(),
    ...generateEvapCodes(),
  ];

  const existingCodes = new Set(allHandCrafted.map((d) => d.code));
  const rangeGenerated = generateP0RangeCodes(allHandCrafted).filter((d) => !existingCodes.has(d.code));

  const powertrain = [...allHandCrafted, ...rangeGenerated];
  const body = generateBodyCodes();
  const chassis = generateChassisCodes();
  const network = generateNetworkCodes();

  const detailed = [...powertrain, ...body, ...chassis, ...network];

  // Deduplicate by code
  const byCode = new Map();
  for (const d of detailed) {
    if (!byCode.has(d.code)) byCode.set(d.code, d);
  }
  const sorted = [...byCode.values()].sort((a, b) => a.code.localeCompare(b.code));

  const skeletons = [
    ...generateSkeletons(sorted, "P", 1, 999, 5),
    ...generateSkeletons(sorted, "B", 1, 999, 5),
    ...generateSkeletons(sorted, "C", 1, 999, 5),
    ...generateSkeletons(sorted, "U", 1, 999, 5),
  ];

  const p1Skeletons = [];
  for (const [family, title, system, urgency] of [
    ["P1", "Manufacturer-Specific Powertrain", SYSTEMS.powertrain, "MEDIUM"],
    ["P2", "Generic Expanded Powertrain", SYSTEMS.powertrain, "MEDIUM"],
    ["P3", "Hybrid/EV Powertrain", SYSTEMS.powertrain, "HIGH"],
    ["B1", "Manufacturer Body", SYSTEMS.body, "LOW"],
    ["C1", "Manufacturer Chassis", SYSTEMS.chassis, "MEDIUM"],
    ["U1", "Manufacturer Network", SYSTEMS.network, "MEDIUM"],
  ]) {
    for (let n = 1; n <= 999; n += 25) {
      const code = `${family}${n.toString().padStart(3, "0")}`;
      p1Skeletons.push(
        makeSkeleton(code, `${title} ${code}`, `${family}xxx code ${code} — consult OEM documentation.`, system, urgency),
      );
    }
  }

  const allSkeletons = [...skeletons, ...p1Skeletons];
  const skByCode = new Map();
  for (const s of allSkeletons) {
    if (!skByCode.has(s.code) && !byCode.has(s.code)) skByCode.set(s.code, s);
  }

  return {
    detailed: sorted,
    skeletons: [...skByCode.values()].sort((a, b) => a.code.localeCompare(b.code)),
  };
}
