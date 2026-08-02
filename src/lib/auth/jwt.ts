/**
 * Optional custom JWT utilities (scaffold).
 * Prefer Supabase Auth sessions for MVP; use this module only if you add
 * machine-to-machine or partner API tokens later.
 */

export function signAccessToken(_payload: Record<string, unknown>): never {
  void _payload;
  throw new Error("Custom JWT signing not implemented yet.");
}

export function verifyAccessToken(_token: string): never {
  void _token;
  throw new Error("Custom JWT verification not implemented yet.");
}
