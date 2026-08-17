import { apiFetch, getToken, setToken } from "./client";
import { SecureStorage } from "../storage/secureStorage";
import {
  demoTokenForProfile,
  getDemoProfileIdFromToken,
  getDemoUser,
  isDemoToken,
  type DemoProfileId,
} from "../demo/data";

export type MobileUser = {
  id: string;
  email: string;
  name: string | null;
  locale: string;
  theme: string;
  plan: string;
};

async function persistUserSession(user: MobileUser, token: string) {
  await setToken(token);
  await SecureStorage.save("userId", user.id);
  await SecureStorage.save("userEmail", user.email);
}

async function clearUserSession() {
  await setToken(null);
  await SecureStorage.remove("userId");
  await SecureStorage.remove("userEmail");
}

export async function login(email: string, password: string) {
  const data = await apiFetch<{ token: string; user: MobileUser }>(
    "/api/v1/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
  );
  await persistUserSession(data.user, data.token);
  return data.user;
}

export async function register(input: {
  email: string;
  password: string;
  name?: string;
  locale?: "en" | "sr" | "de";
}) {
  const data = await apiFetch<{ token: string; user: MobileUser }>(
    "/api/v1/auth/register",
    {
      method: "POST",
      body: JSON.stringify({
        email: input.email,
        password: input.password,
        name: input.name,
        locale: input.locale || "en",
      }),
    },
  );
  await persistUserSession(data.user, data.token);
  return data.user;
}

export async function enterDemo(profileId: DemoProfileId = "pro") {
  const user = getDemoUser(profileId);
  await persistUserSession(user, demoTokenForProfile(profileId));
  return user;
}

export async function me() {
  const token = await getToken();
  if (isDemoToken(token)) {
    return getDemoUser(getDemoProfileIdFromToken(token));
  }
  return apiFetch<MobileUser>("/api/v1/auth/me");
}

export async function logout() {
  const token = await getToken();
  try {
    if (token && !isDemoToken(token)) {
      await apiFetch("/api/v1/auth/logout", { method: "POST" });
    }
  } finally {
    await clearUserSession();
  }
}
