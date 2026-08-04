"use client";

import { useActionState, useEffect, useState } from "react";
import {
  adminLoginAction,
  adminVerify2faAction,
  type AdminActionState,
} from "@/features/admin/auth/actions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";

const initial: AdminActionState = { ok: false };

const fieldClass =
  "auth-field mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground outline-none";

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
            className={fieldClass}
          />
        </label>
        {twoFaState.error ? (
          <p className="auth-alert text-sm text-red-600 dark:text-red-400">
            {twoFaState.error}
          </p>
        ) : null}
        <AuthSubmitButton
          pending={twoFaPending}
          pendingLabel="…"
          label="Verify"
          className="w-full"
        />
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
          className={fieldClass}
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={fieldClass}
        />
      </label>
      {state.error ? (
        <p className="auth-alert text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
      <AuthSubmitButton
        pending={pending}
        pendingLabel="…"
        label="Sign in"
        className="w-full"
      />
    </form>
  );
}
