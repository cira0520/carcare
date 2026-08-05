/**
 * Future provider stubs — implement decode() and register in providers/index.ts.
 *
 * Planned integrations:
 * - autoDNA
 * - carVertical
 * - Vincario
 *
 * Each provider must return the shared VinDecodeResult shape so the
 * frontend and API stay provider-agnostic.
 */

import type { VinDecodeProvider } from "../types";

export function createUnsupportedProvider(
  id: VinDecodeProvider["id"],
): VinDecodeProvider {
  return {
    id,
    async decode() {
      return {
        ok: false,
        provider: id,
        error: "provider_error",
        message: `Provider "${id}" is not configured yet`,
        durationMs: 0,
      };
    },
  };
}
