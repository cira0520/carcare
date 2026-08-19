import Constants from "expo-constants";
import { Platform } from "react-native";

const PRODUCTION_API_URL = "https://carcaredigital.com";

export class ApiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiConfigError";
  }
}

function normalizeUrl(url: string) {
  return url.replace(/\/$/, "");
}

function isLocalhostUrl(url: string) {
  try {
    const { hostname, protocol } = new URL(url);
    if (protocol !== "http:" && protocol !== "https:") return true;
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "10.0.2.2" ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("10.")
    );
  } catch {
    return true;
  }
}

function devFallbackApiUrl() {
  const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;
  if (extra?.apiUrl && !isLocalhostUrl(extra.apiUrl)) {
    return normalizeUrl(extra.apiUrl);
  }
  if (Platform.OS === "android") return "http://10.0.2.2:3000";
  return "http://localhost:3000";
}

/**
 * Resolves the mobile API base URL.
 * Production/release builds MUST have EXPO_PUBLIC_API_URL set to HTTPS — no localhost fallback.
 */
export function resolveApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) {
    const url = normalizeUrl(fromEnv);
    if (__DEV__) return url;
    if (isLocalhostUrl(url) || !url.startsWith("https://")) {
      throw new ApiConfigError(
        "Invalid production API URL. Set EXPO_PUBLIC_API_URL to your HTTPS endpoint.",
      );
    }
    return url;
  }

  if (__DEV__) {
    return devFallbackApiUrl();
  }

  throw new ApiConfigError(
    "Missing EXPO_PUBLIC_API_URL for production build. Configure it in eas.json.",
  );
}

export function getConfiguredProductionApiUrl() {
  return PRODUCTION_API_URL;
}

export { isLocalhostUrl };
