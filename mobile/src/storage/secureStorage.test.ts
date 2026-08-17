import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();

vi.mock("expo-secure-store", () => ({
  setItemAsync: vi.fn(async (key: string, value: string) => {
    store.set(key, value);
  }),
  getItemAsync: vi.fn(async (key: string) => store.get(key) ?? null),
  deleteItemAsync: vi.fn(async (key: string) => {
    store.delete(key);
  }),
}));

import { SecureStorage } from "./secureStorage";

describe("SecureStorage", () => {
  beforeEach(() => {
    store.clear();
    vi.clearAllMocks();
  });

  it("saves and reads user token", async () => {
    await SecureStorage.save("userToken", "abc123");
    await expect(SecureStorage.get("userToken")).resolves.toBe("abc123");
  });

  it("returns null for missing keys", async () => {
    await expect(SecureStorage.get("userEmail")).resolves.toBeNull();
  });

  it("removes a single key", async () => {
    await SecureStorage.save("userId", "user-1");
    await SecureStorage.remove("userId");
    await expect(SecureStorage.get("userId")).resolves.toBeNull();
  });

  it("clears all known keys", async () => {
    await SecureStorage.save("userToken", "t1");
    await SecureStorage.save("adminToken", "t2");
    await SecureStorage.save("userEmail", "a@b.com");
    await SecureStorage.clear();

    await expect(SecureStorage.get("userToken")).resolves.toBeNull();
    await expect(SecureStorage.get("adminToken")).resolves.toBeNull();
    await expect(SecureStorage.get("userEmail")).resolves.toBeNull();
  });
});
