import Constants from "expo-constants";
import { Platform } from "react-native";
import { SecureStorage } from "../storage/secureStorage";

function defaultApiUrl() {
  const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;
  if (extra?.apiUrl) return extra.apiUrl.replace(/\/$/, "");
  // Android emulator cannot reach host localhost — use 10.0.2.2
  if (Platform.OS === "android") return "http://10.0.2.2:3000";
  return "http://localhost:3000";
}

export function getApiBaseUrl() {
  return (
    process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") || defaultApiUrl()
  );
}

export async function getToken(): Promise<string | null> {
  return SecureStorage.get("userToken");
}

export async function setToken(token: string | null): Promise<void> {
  if (!token) {
    await SecureStorage.remove("userToken");
    return;
  }
  await SecureStorage.save("userToken", token);
}

export async function getAdminToken(): Promise<string | null> {
  return SecureStorage.get("adminToken");
}

export async function setAdminToken(token: string | null): Promise<void> {
  if (!token) {
    await SecureStorage.remove("adminToken");
    return;
  }
  await SecureStorage.save("adminToken", token);
}

export async function clearAllTokens(): Promise<void> {
  await SecureStorage.clear();
}

export class ApiError extends Error {
  status: number;
  detail?: string;
  constructor(message: string, status: number, detail?: string) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  return apiFetchWithToken<T>(path, options, await getToken());
}

export async function adminApiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  return apiFetchWithToken<T>(path, options, await getAdminToken());
}

async function apiFetchWithToken<T>(
  path: string,
  options: RequestInit,
  token: string | null,
): Promise<T> {
  const headers = new Headers(options.headers || {});
  const isFormData =
    typeof FormData !== "undefined" &&
    options.body != null &&
    (options.body instanceof FormData ||
      Object.prototype.toString.call(options.body) === "[object FormData]");
  if (!headers.has("Content-Type") && !isFormData) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  const json = (await res.json().catch(() => ({}))) as {
    data?: T;
    title?: string;
    message?: string;
    detail?: string;
    status?: number;
  };

  if (!res.ok) {
    if (res.status === 401) {
      await clearAllTokens();
    }

    throw new ApiError(
      json.message || json.title || `HTTP ${res.status}`,
      res.status,
      json.detail,
    );
  }

  return (json.data ?? json) as T;
}
