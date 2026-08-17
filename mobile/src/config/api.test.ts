import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("resolveApiBaseUrl", () => {
  it("uses EXPO_PUBLIC_API_URL in production when HTTPS", async () => {
    vi.stubEnv("EXPO_PUBLIC_API_URL", "https://carcaredigital.com");
    vi.stubGlobal("__DEV__", false);
    const { resolveApiBaseUrl } = await import("./api");
    expect(resolveApiBaseUrl()).toBe("https://carcaredigital.com");
  });

  it("throws when production env points to localhost", async () => {
    vi.stubEnv("EXPO_PUBLIC_API_URL", "http://localhost:3000");
    vi.stubGlobal("__DEV__", false);
    const { resolveApiBaseUrl, ApiConfigError } = await import("./api");
    expect(() => resolveApiBaseUrl()).toThrow(ApiConfigError);
  });

  it("throws when production build has no API URL", async () => {
    vi.stubEnv("EXPO_PUBLIC_API_URL", "");
    vi.stubGlobal("__DEV__", false);
    const { resolveApiBaseUrl, ApiConfigError } = await import("./api");
    expect(() => resolveApiBaseUrl()).toThrow(ApiConfigError);
  });
});

describe("isLocalhostUrl", () => {
  it("detects localhost and emulator hosts", async () => {
    const { isLocalhostUrl } = await import("./api");
    expect(isLocalhostUrl("http://localhost:3000")).toBe(true);
    expect(isLocalhostUrl("http://10.0.2.2:3000")).toBe(true);
    expect(isLocalhostUrl("https://carcaredigital.com")).toBe(false);
  });
});
