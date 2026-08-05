import type { VinDecodeProvider, VinProviderId } from "../types";
import { createNhtsaProvider } from "./nhtsa";
import { createUnsupportedProvider } from "./stubs";

/**
 * Registry of VIN decode providers. Swap default via VIN_PROVIDER env
 * without changing API or frontend code.
 */
const providers: Record<string, () => VinDecodeProvider> = {
  nhtsa: () => createNhtsaProvider(),
  // Registered as stubs so env switching fails clearly until configured.
  autodna: () => createUnsupportedProvider("autodna"),
  carvertical: () => createUnsupportedProvider("carvertical"),
  vincario: () => createUnsupportedProvider("vincario"),
};

export function getVinProvider(
  id?: VinProviderId | string | null,
): VinDecodeProvider {
  const key = (id || process.env.VIN_PROVIDER || "nhtsa").toLowerCase();
  const factory = providers[key] ?? providers.nhtsa;
  return factory();
}

export function listVinProviderIds(): string[] {
  return Object.keys(providers);
}
