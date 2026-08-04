import { assertServerEnv } from "@/lib/env";

/**
 * Runs once when the server process starts. Validating here means a
 * misconfigured production deploy fails immediately and visibly, instead of
 * throwing on whichever request first touches the missing value.
 *
 * Skipped during `next build`: the build has no database or secrets and must
 * not depend on them.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  assertServerEnv();
}
