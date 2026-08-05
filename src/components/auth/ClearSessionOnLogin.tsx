"use client";

import { useEffect, useRef } from "react";
import { clearWebSessionAction } from "@/lib/auth/actions";

/**
 * Ensures any leftover web session is revoked when the login form is shown.
 * Runs as a Server Action (cookie mutation is allowed there).
 */
export function ClearSessionOnLogin() {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    void clearWebSessionAction();
  }, []);

  return null;
}
