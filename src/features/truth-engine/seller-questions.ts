import type { MissingInfoItem } from "./missing";
import type { DetectedConflict } from "./mileage";

/**
 * Seller question generator from missing / conflicting data.
 */
export function generateSellerQuestions(input: {
  missing: MissingInfoItem[];
  conflicts: DetectedConflict[];
  locale?: string;
}): string[] {
  const sr = input.locale === "sr";
  const questions: string[] = [];

  for (const m of input.missing) {
    switch (m.code) {
      case "timing_belt_unknown":
        questions.push(
          sr
            ? "Možete li dostaviti račun za poslednju zamenu zupčastog kaiša?"
            : "Can you provide the invoice for the last timing belt replacement?",
        );
        break;
      case "obd_missing":
        questions.push(
          sr
            ? "Da li je moguće uraditi OBD očitavanje trenutne kilometraže?"
            : "Is an OBD reading of the current mileage available?",
        );
        break;
      case "insurance_missing":
        questions.push(
          sr
            ? "Možete li podeliti aktuelnu polisu osiguranja?"
            : "Can you share the current insurance policy document?",
        );
        break;
      case "services_without_evidence":
        questions.push(
          sr
            ? "Imate li račune ili potvrde radionice za servise bez priloga?"
            : "Do you have invoices or workshop confirmations for services without attachments?",
        );
        break;
      case "vin_unknown":
        questions.push(
          sr
            ? "Možete li potvrditi VIN sa saobraćajne dozvole?"
            : "Can you confirm the VIN from the registration document?",
        );
        break;
      default:
        break;
    }
  }

  for (const c of input.conflicts) {
    if (c.type === "mileage_decrease") {
      questions.push(
        sr
          ? "Možete li objasniti razliku u kilometraži između ova dva zapisa i dostaviti dokaz?"
          : "Can you explain the mileage difference between these two records and provide supporting evidence?",
      );
    }
    if (c.type === "mileage_jump") {
      questions.push(
        sr
          ? "Koja je bila kilometraža tokom perioda sa velikim skokom i da li postoji servisni zapis?"
          : "What was the mileage during the large-increase period, and is there a service record?",
      );
    }
  }

  if (
    input.missing.some((m) => m.code === "timing_belt_unknown") === false &&
    input.missing.some((m) => /dpf|fap/i.test(m.text))
  ) {
    questions.push(
      sr
        ? "Da li je DPF ikada menján ili profesionalno čišćen?"
        : "Has the DPF ever been replaced or professionally cleaned?",
    );
  }

  return [...new Set(questions)].slice(0, 12);
}

export function generateInspectionChecklist(input: {
  missing: MissingInfoItem[];
  hasActiveDtc: boolean;
  currentKm: number;
  locale?: string;
}): Array<{ section: string; items: string[] }> {
  const sr = input.locale === "sr";
  const sections: Array<{ section: string; items: string[] }> = [
    {
      section: sr ? "Motor" : "Engine",
      items: [
        sr ? "Provera curenja ulja" : "Check for oil leaks",
        sr ? "Zvuk rada na hladno" : "Cold-start noise",
      ],
    },
    {
      section: sr ? "Kočnice" : "Brakes",
      items: [
        sr ? "Debljina paknova / diskova" : "Pad / disc thickness",
        sr ? "Vibracije pri kočenju" : "Vibration under braking",
      ],
    },
    {
      section: sr ? "Dokumenta" : "Documents",
      items: [
        sr ? "VIN na vozilu = dokument" : "VIN on vehicle matches documents",
        sr ? "Servisna knjižica / računi" : "Service book / invoices",
      ],
    },
    {
      section: sr ? "Kilometraža" : "Mileage",
      items: [
        sr
          ? "Uporediti očitavanje sa istorijom"
          : "Compare odometer with history records",
      ],
    },
  ];

  if (input.hasActiveDtc) {
    sections.push({
      section: sr ? "Dijagnostika" : "Diagnostics",
      items: [
        sr
          ? "OBD sken aktivnih i memorisanih kodova"
          : "OBD scan of active and stored codes",
      ],
    });
  }

  if (input.missing.some((m) => m.code === "timing_belt_unknown")) {
    sections[0].items.push(
      sr
        ? "Provera istorije zupčastog kaiša / lanca"
        : "Verify timing belt / chain history",
    );
  }

  if (input.currentKm > 150_000) {
    sections.push({
      section: sr ? "Vešanje" : "Suspension",
      items: [
        sr ? "Lupkanje na neravninama" : "Knocking over bumps",
        sr ? "Stanje silent-blokova" : "Bushing condition",
      ],
    });
  }

  return sections;
}
