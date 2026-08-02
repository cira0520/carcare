"use client";

import { useActionState, useEffect, useState } from "react";
import {
  adminLoginAction,
  adminVerify2faAction,
  type AdminActionState,
} from "@/features/admin/auth/actions";

const initial: AdminActionState = { ok: false };

export function AdminLoginForm({ locale }: { locale: string }) {
  const [state, action, pending] = useActionState(adminLoginAction, initial);
  const [twoFaState, twoFaAction, twoFaPending] = useActionState(
    adminVerify2faAction,
    initial,
  );
  const [show2fa, setShow2fa] = useState(false);

  useEffect(() => {
    if (state.needs2fa) setShow2fa(true);
  }, [state.needs2fa]);

  if (show2fa) {
    return (
      <form action={twoFaAction} className="space-y-4">
        <input type="hidden" name="locale" value={locale} />
        <p className="text-sm text-muted">
          Enter the 6-digit code from your authenticator app.
        </p>
        <label className="block text-sm">
          <span className="text-muted">2FA code</span>
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          />
        </label>
        {twoFaState.error ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            {twoFaState.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={twoFaPending}
          className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {twoFaPending ? "…" : "Verify"}
        </button>
      </form>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <label className="block text-sm">
        <span className="text-muted">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
        />
      </label>
      {state.error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "…" : "Sign in"}
      </button>
    </form>
  );
}
