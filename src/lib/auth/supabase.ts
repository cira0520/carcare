/**
 * Built-in email/password auth (bcrypt + Postgres sessions).
 * Supabase helpers kept as optional stubs for a later migration path.
 */

export function createSupabaseBrowserClient(): never {
  throw new Error(
    "Supabase Auth is not active. Use the built-in session auth in src/lib/auth/.",
  );
}

export function createSupabaseServerClient(): never {
  throw new Error(
    "Supabase Auth is not active. Use the built-in session auth in src/lib/auth/.",
  );
}
