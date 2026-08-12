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

async function postAdmin<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as {
    data?: T;
    message?: string;
    detail?: string;
  };
  if (!res.ok) {
    throw new ApiError(
      json.message || `HTTP ${res.status}`,
      res.status,
      json.detail,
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

export function adminBootstrapUrl(locale = "en"): string {
  return `${getApiBaseUrl()}/api/v1/admin/session/bootstrap?locale=${encodeURIComponent(locale)}`;
}
