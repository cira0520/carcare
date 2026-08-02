import type { CommChannel } from "@/lib/db/schema/communications";
import { COMM_CHANNELS } from "@/lib/db/schema/communications";

export const TEMPLATE_VARIABLES = [
  "ime",
  "prezime",
  "marka",
  "model",
  "godina",
  "registracija",
  "vin",
  "datum",
  "termin",
  "naziv_servisa",
  "telefon_servisa",
  "email_servisa",
  "adresa_servisa",
] as const;

export type TemplateVariable = (typeof TEMPLATE_VARIABLES)[number];

export type TemplateVars = Partial<Record<TemplateVariable, string | number>>;

export function renderTemplate(
  text: string,
  vars: TemplateVars,
): string {
  return text.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_, key: string) => {
    const k = key.toLowerCase() as TemplateVariable;
    const value = vars[k];
    return value == null || value === "" ? "" : String(value);
  });
}

export function parseChannelList(raw: string | null | undefined): CommChannel[] {
  if (!raw) return [...COMM_CHANNELS];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [...COMM_CHANNELS];
    return parsed.filter(
      (c): c is CommChannel =>
        typeof c === "string" &&
        (COMM_CHANNELS as readonly string[]).includes(c),
    );
  } catch {
    return [...COMM_CHANNELS];
  }
}

export function isCommChannel(value: unknown): value is CommChannel {
  return (
    typeof value === "string" &&
    (COMM_CHANNELS as readonly string[]).includes(value)
  );
}
