import { apiFetch, getToken, setToken } from "./client";
import { DEMO_TOKEN, demoUser } from "../demo/data";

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
  await setToken(data.token);
  return data.user;
}

export async function enterDemo() {
  await setToken(DEMO_TOKEN);
  return demoUser;
}

export async function me() {
  const token = await getToken();
  if (token === DEMO_TOKEN) return demoUser;
  return apiFetch<MobileUser>("/api/v1/auth/me");
}

export async function logout() {
  const token = await getToken();
  try {
    if (token && token !== DEMO_TOKEN) {
      await apiFetch("/api/v1/auth/logout", { method: "POST" });
    }
  } finally {
    await setToken(null);
  }
}
