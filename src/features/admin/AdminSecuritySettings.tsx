"use client";

import { useActionState } from "react";
import {
  adminEnable2faConfirmAction,
  adminEnable2faStartAction,
  type AdminActionState,
} from "@/features/admin/auth/actions";

const initial: AdminActionState = { ok: false };

export function AdminSecuritySettings({
  totpEnabled,
}: {
  totpEnabled: boolean;
}) {
  const [setup, startAction, starting] = useActionState(
    async (_prev: AdminActionState) => adminEnable2faStartAction(),
    initial,
  );
  const [confirm, confirmAction, confirming] = useActionState(
    adminEnable2faConfirmAction,
    initial,
  );

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h2 className="text-sm font-semibold">Two-factor authentication</h2>
      <p className="mt-1 text-sm text-muted">
        Status:{" "}
        <strong>{totpEnabled || confirm.ok ? "Enabled" : "Disabled"}</strong>
      </p>

      {!totpEnabled && !setup.totpSecret ? (
        <form action={startAction} className="mt-4">
          <button
            type="submit"
            disabled={starting}
            className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-background"
          >
            {starting ? "…" : "Set up 2FA"}
          </button>
        </form>
      ) : null}

      {setup.totpSecret ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-muted">
            Add this secret to your authenticator app, then enter a code.
          </p>
          <code className="block break-all rounded-lg bg-background px-3 py-2 text-xs">
            {setup.totpSecret}
          </code>
          {setup.totpSetupUri ? (
            <p className="break-all text-xs text-muted">{setup.totpSetupUri}</p>
          ) : null}
          <form action={confirmAction} className="flex flex-wrap gap-2">
            <input
              name="code"
              inputMode="numeric"
              required
              placeholder="123456"
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
            <button
              type="submit"
              disabled={confirming}
              className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white"
            >
              Confirm
            </button>
          </form>
          {confirm.error ? (
            <p className="text-sm text-red-600">{confirm.error}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
