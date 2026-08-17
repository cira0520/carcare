import * as SecureStore from "expo-secure-store";

/** Keys stored in Expo SecureStore (Keychain / EncryptedSharedPreferences). */
export interface SecureStorageKeys {
  userToken: string;
  adminToken: string;
  userId: string;
  userEmail: string;
}

const KEY_MAP: Record<keyof SecureStorageKeys, string> = {
  userToken: "cc_mobile_token",
  adminToken: "cc_admin_mobile_token",
  userId: "cc_mobile_user_id",
  userEmail: "cc_mobile_user_email",
};

export const SecureStorage = {
  async save<K extends keyof SecureStorageKeys>(
    key: K,
    value: SecureStorageKeys[K],
  ): Promise<void> {
    try {
      await SecureStore.setItemAsync(KEY_MAP[key], value);
    } catch (error) {
      console.error(`[SecureStorage] Error saving ${key}:`, error);
      throw new Error(`Failed to save ${key}`);
    }
  },

  async get<K extends keyof SecureStorageKeys>(
    key: K,
  ): Promise<SecureStorageKeys[K] | null> {
    try {
      return (await SecureStore.getItemAsync(KEY_MAP[key])) as
        | SecureStorageKeys[K]
        | null;
    } catch (error) {
      console.error(`[SecureStorage] Error getting ${key}:`, error);
      return null;
    }
  },

  async remove(key: keyof SecureStorageKeys): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(KEY_MAP[key]);
    } catch (error) {
      console.error(`[SecureStorage] Error removing ${key}:`, error);
    }
  },

  async clear(): Promise<void> {
    await Promise.all(
      (Object.keys(KEY_MAP) as (keyof SecureStorageKeys)[]).map((key) =>
        this.remove(key),
      ),
    );
  },
};
