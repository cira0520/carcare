import {
  adminApiFetch,
  getApiBaseUrl,
  setAdminToken,
  setToken,
  ApiError,
} from "./client";

export type MobileAdmin = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  totpEnabled: boolean;
  permissions: string[];
};

function friendlyAdminError(
  status: number,
  errorCode?: string,
  message?: string,
): string {
  if (errorCode === "invalid_credentials" || status === 401) {
    return "Wrong email or password. Use your platform admin account (not the driver app login).";
  }
  if (errorCode === "rate_limited" || status === 429) {
    return "Too many attempts. Wait a few minutes and try again.";
  }
  if (errorCode === "needs_2fa") {
    return "Two-factor code required.";
  }
  if (status >= 500) {
    return "Server error. Try again in a moment.";
  }
  if (message && message !== "Admin login failed") return message;
  return message || `Request failed (HTTP ${status})`;
}

async function postAdmin<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${getApiBaseUrl()}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      `Cannot reach API at ${getApiBaseUrl()}. Check network.`,
      0,
    );
  }

  const json = (await res.json().catch(() => ({}))) as {
    data?: T;
    error?: string;
    message?: string;
    detail?: string;
  };
  if (!res.ok) {
    throw new ApiError(
      friendlyAdminError(res.status, json.error, json.message),
      res.status,
      json.detail || json.error,
    );
  }
  return (json.data ?? json) as T;
}

export async function login(email: string, password: string): Promise<{
  admin?: MobileAdmin;
  needs2fa?: boolean;
  pending2faTicket?: string;
}> {
  const result = await postAdmin<
    | { token: string; admin: MobileAdmin }
    | { needs2fa: true; pending2faTicket: string }
  >("/api/v1/admin/login", { email, password });

  if ("needs2fa" in result && result.needs2fa) {
    return {
      needs2fa: true,
      pending2faTicket: result.pending2faTicket,
    };
  }

  const session = result as { token: string; admin: MobileAdmin };
  if (!session.token) {
    throw new ApiError("Admin login returned no session token", 500);
  }
  await setToken(null);
  await setAdminToken(session.token);
  return { admin: session.admin };
}

export async function verify2fa(
  pending2faTicket: string,
  code: string,
): Promise<MobileAdmin> {
  const result = await postAdmin<{ token: string; admin: MobileAdmin }>(
    "/api/v1/admin/verify-2fa",
    { pending2faTicket, code },
  );
  await setToken(null);
  await setAdminToken(result.token);
  return result.admin;
}

export async function me(): Promise<MobileAdmin> {
  const result = await adminApiFetch<{ admin: MobileAdmin }>("/api/v1/admin/me");
  return result.admin;
}

export async function logout(): Promise<void> {
  try {
    await adminApiFetch<{ ok: true }>("/api/v1/admin/logout", {
      method: "POST",
    });
  } finally {
    await setAdminToken(null);
  }
}

export function adminBootstrapUrl(locale = "en", accessToken?: string): string {
  const base = `${getApiBaseUrl()}/api/v1/admin/session/bootstrap?locale=${encodeURIComponent(locale)}`;
  if (!accessToken) return base;
  return `${base}&access_token=${encodeURIComponent(accessToken)}`;
}
