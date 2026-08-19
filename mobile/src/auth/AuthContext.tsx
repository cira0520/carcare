import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as authApi from "../api/auth";
import type { MobileUser } from "../api/auth";
import * as adminApi from "../api/admin";
import type { MobileAdmin } from "../api/admin";
import { getAdminToken, getToken, setToken, clearAllTokens } from "../api/client";
import {
  getDemoProfileIdFromToken,
  isDemoToken,
  type DemoProfileId,
} from "../demo/data";

export type AuthMode = "user" | "admin" | null;

type AuthContextValue = {
  mode: AuthMode;
  user: MobileUser | null;
  admin: MobileAdmin | null;
  loading: boolean;
  isDemo: boolean;
  demoProfileId: DemoProfileId | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  signInAdmin: (
    email: string,
    password: string,
  ) => Promise<{ needs2fa?: boolean; pending2faTicket?: string }>;
  verifyAdmin2fa: (
    pending2faTicket: string,
    code: string,
  ) => Promise<void>;
  enterDemo: (profileId?: DemoProfileId) => Promise<void>;
  switchDemoProfile: (profileId: DemoProfileId) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [admin, setAdmin] = useState<MobileAdmin | null>(null);
  const [mode, setMode] = useState<AuthMode>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [demoProfileId, setDemoProfileId] = useState<DemoProfileId | null>(null);

  const clearSession = useCallback(() => {
    setUser(null);
    setAdmin(null);
    setMode(null);
    setIsDemo(false);
    setDemoProfileId(null);
  }, []);

  const refresh = useCallback(async () => {
    const adminToken = await getAdminToken();
    if (adminToken) {
      try {
        const me = await adminApi.me();
        setAdmin(me);
        setUser(null);
        setMode("admin");
        setIsDemo(false);
        setDemoProfileId(null);
        return;
      } catch {
        await adminApi.logout().catch(() => undefined);
        clearSession();
        return;
      }
    }

    const token = await getToken();
    if (!token) {
      clearSession();
      return;
    }

    try {
      const me = await authApi.me();
      setUser(me);
      setAdmin(null);
      setMode("user");
      const demo = isDemoToken(token);
      setIsDemo(demo);
      setDemoProfileId(demo ? getDemoProfileIdFromToken(token) : null);
    } catch {
      await clearAllTokens();
      clearSession();
    }
  }, [clearSession]);

  useEffect(() => {
    (async () => {
      try {
        await refresh();
      } finally {
        setLoading(false);
      }
    })();
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      mode,
      user,
      admin,
      loading,
      isDemo,
      demoProfileId,
      async signIn(email, password) {
        const u = await authApi.login(email.trim(), password);
        await adminApi.logout().catch(() => undefined);
        setUser(u);
        setAdmin(null);
        setMode("user");
        setIsDemo(false);
        setDemoProfileId(null);
      },
      async signUp(email, password, name) {
        const u = await authApi.register({
          email: email.trim(),
          password,
          name,
        });
        await adminApi.logout().catch(() => undefined);
        setUser(u);
        setAdmin(null);
        setMode("user");
        setIsDemo(false);
        setDemoProfileId(null);
      },
      async signInAdmin(email, password) {
        const result = await adminApi.login(email.trim(), password);
        if (result.needs2fa && result.pending2faTicket) {
          return {
            needs2fa: true,
            pending2faTicket: result.pending2faTicket,
          };
        }
        setAdmin(result.admin ?? null);
        setUser(null);
        setMode("admin");
        setIsDemo(false);
        setDemoProfileId(null);
        return {};
      },
      async verifyAdmin2fa(pending2faTicket, code) {
        const me = await adminApi.verify2fa(pending2faTicket, code);
        setAdmin(me);
        setUser(null);
        setMode("admin");
        setIsDemo(false);
        setDemoProfileId(null);
      },
      async enterDemo(profileId = "pro") {
        await adminApi.logout().catch(() => undefined);
        const u = await authApi.enterDemo(profileId);
        setUser(u);
        setAdmin(null);
        setMode("user");
        setIsDemo(true);
        setDemoProfileId(profileId);
      },
      async switchDemoProfile(profileId) {
        const u = await authApi.enterDemo(profileId);
        setUser(u);
        setAdmin(null);
        setMode("user");
        setIsDemo(true);
        setDemoProfileId(profileId);
      },
      async signOut() {
        if (mode === "admin") {
          await adminApi.logout();
        } else {
          await authApi.logout();
        }
        await clearAllTokens();
        clearSession();
      },
      refresh,
    }),
    [
      mode,
      user,
      admin,
      loading,
      isDemo,
      demoProfileId,
      refresh,
      clearSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
