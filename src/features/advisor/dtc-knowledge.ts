/**
 * Compact onboard DTC reference for local AI (no paid API required).
 * Codes are SAE J2012-style summaries — always tell users to verify with a scanner/workshop.
 */

export type DtcEntry = {
  code: string;
  titleEn: string;
  titleSr: string;
  meaningEn: string;
  meaningSr: string;
  urgency: "low" | "medium" | "high";
  causesEn: string[];
  causesSr: string[];
  checksEn: string[];
  checksSr: string[];
};

const U = {
  low: "low" as const,
  medium: "medium" as const,
  high: "high" as const,
};

/** Common powertrain / chassis / body codes owners ask about most. */
export const DTC_KNOWLEDGE: DtcEntry[] = [
  {
    code: "P0300",
    titleEn: "Random/multiple cylinder misfire",
    titleSr: "Nasumični / višestruki propuštaji paljenja",
    meaningEn: "The ECU detected misfires on multiple cylinders.",
    meaningSr: "ECU je detektovao propuštaje paljenja na više cilindara.",
    urgency: U.high,
    causesEn: ["Spark plugs/coils", "Fuel delivery", "Vacuum leak", "Low compression"],
    causesSr: ["Svećice/bobine", "Doprema goriva", "Propuštanje usisa", "Niska kompresija"],
    checksEn: ["Scan freeze-frame", "Ignition components", "Fuel pressure", "Intake leaks"],
    checksSr: ["Freeze-frame snimak", "Paljenje", "Pritisak goriva", "Curenje usisa"],
  },
  {
    code: "P0301",
    titleEn: "Cylinder 1 misfire",
    titleSr: "Propuštaj paljenja — cilindar 1",
    meaningEn: "Misfire detected specifically on cylinder 1.",
    meaningSr: "Propuštaj paljenja detektovan na cilindru 1.",
    urgency: U.high,
    causesEn: ["Coil/plug on cyl 1", "Injector", "Compression", "Wiring"],
    causesSr: ["Bobina/svećica cil. 1", "Dizna", "Kompresija", "Kablovi"],
    checksEn: ["Swap coil with another cylinder", "Plug condition", "Injector pulse"],
    checksSr: ["Zameni bobinu sa drugim cilindrom", "Stanje svećice", "Impuls dizne"],
  },
  {
    code: "P0171",
    titleEn: "System too lean (Bank 1)",
    titleSr: "Smesa premršava (Bank 1)",
    meaningEn: "Fuel trim shows the mixture is too lean on bank 1.",
    meaningSr: "Fuel trim pokazuje premršavu smešu na banku 1.",
    urgency: U.medium,
    causesEn: ["Vacuum/intake leak", "MAF dirty", "Weak fuel pump", "O2 sensor"],
    causesSr: ["Curenje usisa", "Prljav MAF", "Slaba pumpa", "lambda sonde"],
    checksEn: ["Smoke test intake", "MAF readings", "Fuel pressure", "STFT/LTFT"],
    checksSr: ["Smoke test usisa", "MAF očitavanja", "Pritisak goriva", "STFT/LTFT"],
  },
  {
    code: "P0172",
    titleEn: "System too rich (Bank 1)",
    titleSr: "Smesa prebogata (Bank 1)",
    meaningEn: "Fuel trim shows the mixture is too rich on bank 1.",
    meaningSr: "Fuel trim pokazuje prebogatu smešu na banku 1.",
    urgency: U.medium,
    causesEn: ["Leaking injector", "High fuel pressure", "Faulty MAF", "EVAP purge stuck"],
    causesSr: ["Curenje dizne", "Visok pritisak goriva", "Loš MAF", "EVAP purge zaglavljen"],
    checksEn: ["Fuel trims", "Injector balance", "MAF", "Purge valve"],
    checksSr: ["Fuel trimovi", "Balans dizni", "MAF", "Purge ventil"],
  },
  {
    code: "P0420",
    titleEn: "Catalyst efficiency below threshold (Bank 1)",
    titleSr: "Niska efikasnost katalizatora (Bank 1)",
    meaningEn: "Rear O2 activity suggests the catalytic converter is not efficient enough.",
    meaningSr: "Zadnja lambda ukazuje da katalizator nije dovoljno efikasan.",
    urgency: U.medium,
    causesEn: ["Aging catalyst", "Exhaust leak before rear O2", "Bad rear O2", "Ongoing misfire"],
    causesSr: ["Istrošen katalizator", "Curenje izduva pre zadnje lambda", "Loša zadnja lambda", "Propuštaji paljenja"],
    checksEn: ["Confirm no active misfires", "Exhaust leaks", "O2 waveforms", "Catalyst age/mileage"],
    checksSr: ["Proveri da nema misfire", "Curenje izduva", "O2 signali", "Starost/km katalizatora"],
  },
  {
    code: "P0430",
    titleEn: "Catalyst efficiency below threshold (Bank 2)",
    titleSr: "Niska efikasnost katalizatora (Bank 2)",
    meaningEn: "Same as P0420 for bank 2 on V-engines.",
    meaningSr: "Isto kao P0420 za bank 2 na V motorima.",
    urgency: U.medium,
    causesEn: ["Aging catalyst bank 2", "Exhaust leak", "Rear O2 fault"],
    causesSr: ["Istrošen katalizator bank 2", "Curenje izduva", "Kvar zadnje lambda"],
    checksEn: ["Bank 2 exhaust path", "O2 sensors", "Misfire history"],
    checksSr: ["Izduv bank 2", "Lambda sonde", "Istorija misfire"],
  },
  {
    code: "P0128",
    titleEn: "Coolant thermostat (coolant temp below regulation)",
    titleSr: "Termostat (temperatura ispod regulacije)",
    meaningEn: "Engine is taking too long to reach operating temperature.",
    meaningSr: "Motor predugo stiže do radne temperature.",
    urgency: U.low,
    causesEn: ["Stuck-open thermostat", "Coolant temp sensor", "Low coolant"],
    causesSr: ["Termostat otvoren", "Senzor temp. rashladne", "Nizak nivo tečnosti"],
    checksEn: ["Thermostat operation", "CTS reading vs actual", "Coolant level"],
    checksSr: ["Rad termostata", "CTS vs stvarna temp.", "Nivo tečnosti"],
  },
  {
    code: "P0113",
    titleEn: "Intake air temperature sensor circuit high",
    titleSr: "Senzor temp. usisnog vazduha — visok signal",
    meaningEn: "IAT circuit reports an implausibly high voltage / open circuit.",
    meaningSr: "IAT kolo prijavljuje previsok napon / prekid.",
    urgency: U.low,
    causesEn: ["Unplugged IAT/MAF", "Open wiring", "Faulty sensor"],
    causesSr: ["Isključen IAT/MAF", "Prekid kabla", "Loš senzor"],
    checksEn: ["Connector", "Wiring continuity", "Sensor resistance"],
    checksSr: ["Konektor", "Kontinuitet kabla", "Otpor senzora"],
  },
  {
    code: "P0101",
    titleEn: "MAF sensor circuit range/performance",
    titleSr: "MAF senzor — opseg/performanse",
    meaningEn: "Mass airflow readings are outside expected range.",
    meaningSr: "Očitavanja protoka vazduha van očekivanog opsega.",
    urgency: U.medium,
    causesEn: ["Dirty MAF", "Intake leak after MAF", "Wrong air filter", "Faulty MAF"],
    causesSr: ["Prljav MAF", "Curenje usisa posle MAF", "Pogrešan filter", "Loš MAF"],
    checksEn: ["Clean MAF carefully", "Intake boots", "Live MAF g/s vs RPM"],
    checksSr: ["Očisti MAF pažljivo", "Usisna creva", "Live MAF g/s vs obrtaji"],
  },
  {
    code: "P0401",
    titleEn: "EGR insufficient flow",
    titleSr: "EGR — nedovoljan protok",
    meaningEn: "Exhaust gas recirculation flow is lower than commanded.",
    meaningSr: "Protok EGR manji od komandovanog.",
    urgency: U.medium,
    causesEn: ["Carbon-clogged EGR", "Faulty EGR valve", "Blocked passages", "DPFE/sensor issues"],
    causesSr: ["Začepljen EGR", "Loš EGR ventil", "Začepljeni kanali", "Senzor protoka"],
    checksEn: ["EGR valve movement", "Passage cleaning", "Related sensors"],
    checksSr: ["Kretanje EGR ventila", "Čišćenje kanala", "Povezani senzori"],
  },
  {
    code: "P0442",
    titleEn: "EVAP system small leak",
    titleSr: "EVAP — mali propuštaj",
    meaningEn: "Fuel vapor system detected a small leak.",
    meaningSr: "Sistem para goriva detektovao mali propuštaj.",
    urgency: U.low,
    causesEn: ["Loose gas cap", "Cracked hose", "Purge/vent valve", "Canister leak"],
    causesSr: ["Labav čep rezervoara", "Napuklo crevo", "Purge/vent ventil", "Curenje kanistera"],
    checksEn: ["Gas cap seal", "Smoke test EVAP", "Purge/vent command"],
    checksSr: ["Zaptivanje čepa", "Smoke test EVAP", "Komanda purge/vent"],
  },
  {
    code: "P0455",
    titleEn: "EVAP system large leak",
    titleSr: "EVAP — veliki propuštaj",
    meaningEn: "A large leak was detected in the evaporative system.",
    meaningSr: "Detektovan veliki propuštaj u EVAP sistemu.",
    urgency: U.low,
    causesEn: ["Missing/loose gas cap", "Disconnected hose", "Failed vent valve"],
    causesSr: ["Nedostaje/labav čep", "Isključeno crevo", "Loš vent ventil"],
    checksEn: ["Cap first", "Visible EVAP hoses", "Smoke test"],
    checksSr: ["Prvo čep", "Vidljiva EVAP creva", "Smoke test"],
  },
  {
    code: "P0507",
    titleEn: "Idle control system RPM higher than expected",
    titleSr: "Kontrola lerovanja — obrtaji previsoki",
    meaningEn: "Engine idle speed is higher than the target.",
    meaningSr: "Lerovanje više od ciljnog.",
    urgency: U.low,
    causesEn: ["Vacuum leak", "Dirty throttle body", "IAC/electronic throttle adaptation"],
    causesSr: ["Curenje usisa", "Prljav leptir", "IAC/adaptacija elektronskog leptira"],
    checksEn: ["Throttle cleaning + adaptation", "Intake leaks", "Idle relearn"],
    checksSr: ["Čišćenje leptira + adaptacija", "Curenje usisa", "Idle relearn"],
  },
  {
    code: "P0700",
    titleEn: "Transmission control system (MIL request)",
    titleSr: "Sistem menjača (zahtev za MIL)",
    meaningEn: "Transmission controller requested the check-engine light; look for specific TCM codes too.",
    meaningSr: "Kontroler menjača traži check-engine; potraži i TCM kodove.",
    urgency: U.medium,
    causesEn: ["TCM fault present", "Solenoid/pressure issue", "Wiring between ECU-TCM"],
    causesSr: ["TCM kvar", "Solenoid/pritisak", "Kablovi ECU-TCM"],
    checksEn: ["Read TCM codes", "Fluid level/condition", "Shift quality"],
    checksSr: ["Očitaj TCM kodove", "Nivo/stanje ulja", "Kvalitet menjanja"],
  },
  {
    code: "P0299",
    titleEn: "Turbo/supercharger underboost",
    titleSr: "Turbo — nedovoljan pritisak (underboost)",
    meaningEn: "Boost pressure is lower than commanded.",
    meaningSr: "Pritisak turba niži od komandovanog.",
    urgency: U.medium,
    causesEn: ["Boost leak", "Wastegate stuck open", "Weak turbo", "Dirty intercooler piping"],
    causesSr: ["Curenje pritiska", "Wastegate otvoren", "Slab turbo", "Prljave cevi interkulera"],
    checksEn: ["Smoke/boost leak test", "Wastegate actuator", "Requested vs actual boost"],
    checksSr: ["Test curenja pritiska", "Aktuator wastegate", "Traženi vs stvarni boost"],
  },
  {
    code: "P0234",
    titleEn: "Turbo/supercharger overboost",
    titleSr: "Turbo — prevelik pritisak (overboost)",
    meaningEn: "Boost pressure exceeded the allowed limit.",
    meaningSr: "Pritisak turba premašio dozvoljeni limit.",
    urgency: U.high,
    causesEn: ["Wastegate stuck closed", "Boost control solenoid", "Incorrect tuning"],
    causesSr: ["Wastegate zatvoren", "Solenoid kontrole", "Pogrešan chip/tune"],
    checksEn: ["Stop hard pulls until fixed", "Wastegate freedom", "Boost control duty"],
    checksSr: ["Izbegavaj jake ubrzanja", "Sloboda wastegate", "Duty kontrole boost-a"],
  },
  {
    code: "P0011",
    titleEn: "Camshaft position timing over-advanced (Bank 1)",
    titleSr: "Bregasta — timing previše napred (Bank 1)",
    meaningEn: "Variable valve timing is more advanced than commanded.",
    meaningSr: "Varijabilni timing bregaste napredniji od komande.",
    urgency: U.medium,
    causesEn: ["Dirty oil / wrong viscosity", "VVT solenoid", "Stretched timing chain", "Oil control valve"],
    causesSr: ["Prljavo/pogrešno ulje", "VVT solenoid", "Razvučen lanac", "Oil control ventil"],
    checksEn: ["Oil condition/level", "VVT solenoid screen", "Cam correlation"],
    checksSr: ["Stanje/nivo ulja", "VVT solenoid sito", "Korelacija bregaste"],
  },
  {
    code: "P0014",
    titleEn: "Camshaft position timing over-advanced (Bank 1 exhaust)",
    titleSr: "Bregasta ispuh — timing previše napred (Bank 1)",
    meaningEn: "Exhaust cam timing advanced beyond target.",
    meaningSr: "Ispušna bregasta naprednija od cilja.",
    urgency: U.medium,
    causesEn: ["Oil issues", "Exhaust VVT solenoid", "Cam phaser"],
    causesSr: ["Problem sa uljem", "Ispušni VVT solenoid", "Cam phaser"],
    checksEn: ["Oil service first", "Solenoid test", "Listen for chain rattle"],
    checksSr: ["Prvo servis ulja", "Test solenoida", "Šum lanca"],
  },
  {
    code: "P0335",
    titleEn: "Crankshaft position sensor circuit",
    titleSr: "Senzor radilice — kolo",
    meaningEn: "Crank sensor signal missing or implausible — can cause no-start or stalling.",
    meaningSr: "Signal senzora radilice nedostaje ili je nerealan — može biti no-start ili gašenje.",
    urgency: U.high,
    causesEn: ["Faulty CKP sensor", "Wiring/reluctor gap", "Tone ring damage"],
    causesSr: ["Loš CKP senzor", "Kablovi/razmak", "Oštećen tone ring"],
    checksEn: ["Sensor signal with scope", "Connector corrosion", "Reluctor integrity"],
    checksSr: ["Signal osciloskopom", "Korozija konektora", "Stanje reluktora"],
  },
  {
    code: "P0340",
    titleEn: "Camshaft position sensor circuit",
    titleSr: "Senzor bregaste — kolo",
    meaningEn: "Cam sensor circuit fault affecting sync and starting.",
    meaningSr: "Kvar kola senzora bregaste — utiče na sinhronizaciju i start.",
    urgency: U.high,
    causesEn: ["CMP sensor", "Wiring", "Timing correlation issue"],
    causesSr: ["CMP senzor", "Kablovi", "Problem korelacije timing-a"],
    checksEn: ["CMP signal", "Compare to CKP", "Connector"],
    checksSr: ["CMP signal", "Uporedi sa CKP", "Konektor"],
  },
  {
    code: "P0562",
    titleEn: "System voltage low",
    titleSr: "Napon sistema nizak",
    meaningEn: "Vehicle electrical system voltage is below normal.",
    meaningSr: "Napon električnog sistema ispod normale.",
    urgency: U.medium,
    causesEn: ["Weak battery", "Alternator/regulator", "Poor ground", "High resistance cables"],
    causesSr: ["Slaba baterija", "Alternator/regulator", "Loša masa", "Otpor na kablovima"],
    checksEn: ["Battery load test", "Charging voltage ~13.5–14.7V", "Ground straps"],
    checksSr: ["Load test baterije", "Napon punjenja ~13.5–14.7V", "Mase"],
  },
  {
    code: "P0685",
    titleEn: "ECM/PCM power relay control circuit open",
    titleSr: "Relej napajanja ECU — otvoreno kolo",
    meaningEn: "Engine computer power relay control circuit problem.",
    meaningSr: "Problem u kolu releja napajanja računara motora.",
    urgency: U.high,
    causesEn: ["Relay", "Fuse", "Wiring to PCM", "PCM fault (less common)"],
    causesSr: ["Relej", "Osigurač", "Kablovi do PCM", "Retko sam PCM"],
    checksEn: ["Relay click/power", "Fuses", "Voltage at PCM"],
    checksSr: ["Relej klik/napajanje", "Osigurači", "Napon na PCM"],
  },
  {
    code: "C1234",
    titleEn: "ABS speed sensor (generic placeholder family)",
    titleSr: "ABS senzor brzine (generička porodica)",
    meaningEn: "Many makers use C12xx for wheel-speed sensor faults — confirm exact OEM definition.",
    meaningSr: "Mnogi proizvođači koriste C12xx za senzore točkova — potvrdi tačnu OEM definiciju.",
    urgency: U.medium,
    causesEn: ["Wheel speed sensor", "Tone ring", "ABS module wiring"],
    causesSr: ["Senzor brzine točka", "Tone ring", "Kablovi ABS"],
    checksEn: ["Sensor air gap", "Harness at knuckle", "ABS live data per wheel"],
    checksSr: ["Vazdušni razmak senzora", "Kabloč na glavi", "ABS live po točku"],
  },
  {
    code: "U0100",
    titleEn: "Lost communication with ECM/PCM",
    titleSr: "Izgubljena komunikacija sa ECM/PCM",
    meaningEn: "Another module cannot talk to the engine computer on the network.",
    meaningSr: "Drugi modul ne može da komunicira sa računarom motora.",
    urgency: U.high,
    causesEn: ["Network wiring", "Low voltage", "ECM power/ground", "Module failure"],
    causesSr: ["Mrežni kablovi", "Nizak napon", "Napajanje/masa ECM", "Kvar modula"],
    checksEn: ["Battery voltage first", "CAN resistance ~60Ω", "Module powers"],
    checksSr: ["Prvo napon baterije", "CAN otpor ~60Ω", "Napajanja modula"],
  },
];

const BY_CODE = new Map(
  DTC_KNOWLEDGE.map((e) => [e.code.toUpperCase(), e]),
);

/** Match Pxxxx / Cxxxx / Bxxxx / Uxxxx in free text. */
export function extractDtcCodes(text: string): string[] {
  const matches = text.toUpperCase().match(/\b[PCBU][0-9A-F]{4}\b/g) || [];
  return [...new Set(matches)];
}

export function lookupDtc(code: string): DtcEntry | null {
  return BY_CODE.get(code.trim().toUpperCase()) || null;
}

export function formatDtcKnowledgeBlock(
  codes: string[],
  locale: string,
): string | null {
  const sr = locale === "sr";
  const lines: string[] = [];

  for (const code of codes) {
    const entry = lookupDtc(code);
    if (!entry) {
      lines.push(
        sr
          ? `${code}: nema lokalnog opisa — objasni opšte (porodica koda) i predloži dijagnostiku; ne izmišljaj precizan OEM tekst.`
          : `${code}: no local definition — explain the code family generally and suggest diagnostics; do not invent a precise OEM text.`,
      );
      continue;
    }
    const title = sr ? entry.titleSr : entry.titleEn;
    const meaning = sr ? entry.meaningSr : entry.meaningEn;
    const causes = (sr ? entry.causesSr : entry.causesEn).join("; ");
    const checks = (sr ? entry.checksSr : entry.checksEn).join("; ");
    const urgencyLabel =
      entry.urgency === "high"
        ? sr
          ? "🔴 visoka"
          : "🔴 high"
        : entry.urgency === "medium"
          ? sr
            ? "🟡 srednja"
            : "🟡 medium"
          : sr
            ? "🟢 niska"
            : "🟢 low";
    lines.push(
      `${entry.code} — ${title}\n` +
        `  ${sr ? "Značenje" : "Meaning"}: ${meaning}\n` +
        `  ${sr ? "Hitnost" : "Urgency"}: ${urgencyLabel}\n` +
        `  ${sr ? "Česti uzroci" : "Common causes"}: ${causes}\n` +
        `  ${sr ? "Provere" : "Checks"}: ${checks}`,
    );
  }

  if (lines.length === 0) return null;

  const header = sr
    ? "LOKALNA DTC BAZA (koristi kao referentni materijal; prilagodi vozilu iz konteksta):"
    : "LOCAL DTC REFERENCE (use as source material; adapt to the vehicle in context):";

  return `${header}\n${lines.join("\n\n")}`;
}
