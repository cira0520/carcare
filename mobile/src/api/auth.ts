import { apiFetch, setToken } from "./client";

export type MobileUser = {
  id: string;
  email: string;
  name: string | null;
  locale: string;
  theme: string;
  plan: string;
};

export async function login(email: string, password: string) {
  const data = await apiFetch<{ token: string; user: MobileUser }>(
    "/api/v1/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
  );
  await setToken(data.token);
  return data.user;
}

export async function register(input: {
  email: string;
  password: string;
  name?: string;
  locale?: "en" | "sr";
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
  await setToken(data.token);
  return data.user;
}

export async function me() {
  return apiFetch<MobileUser>("/api/v1/auth/me");
}

export async function logout() {
  try {
    await apiFetch("/api/v1/auth/logout", { method: "POST" });
  } finally {
    await setToken(null);
  }
}
