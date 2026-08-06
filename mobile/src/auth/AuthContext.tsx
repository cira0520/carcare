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
import { getToken, setToken } from "../api/client";
import {
  getDemoProfileIdFromToken,
  isDemoToken,
  type DemoProfileId,
} from "../demo/data";

type AuthContextValue = {
  user: MobileUser | null;
  loading: boolean;
  isDemo: boolean;
  demoProfileId: DemoProfileId | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  enterDemo: (profileId?: DemoProfileId) => Promise<void>;
  switchDemoProfile: (profileId: DemoProfileId) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [demoProfileId, setDemoProfileId] = useState<DemoProfileId | null>(null);

  const refresh = useCallback(async () => {
    const token = await getToken();
    if (!token) {
      setUser(null);
      setIsDemo(false);
      setDemoProfileId(null);
      return;
    }
    try {
      const me = await authApi.me();
      setUser(me);
      const demo = isDemoToken(token);
      setIsDemo(demo);
      setDemoProfileId(demo ? getDemoProfileIdFromToken(token) : null);
    } catch {
      await setToken(null);
      setUser(null);
      setIsDemo(false);
      setDemoProfileId(null);
    }
  }, []);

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
      user,
      loading,
      isDemo,
      demoProfileId,
      async signIn(email, password) {
        const u = await authApi.login(email.trim(), password);
        setUser(u);
        setIsDemo(false);
        setDemoProfileId(null);
      },
      async signUp(email, password, name) {
        const u = await authApi.register({
          email: email.trim(),
          password,
          name,
        });
        setUser(u);
        setIsDemo(false);
        setDemoProfileId(null);
      },
      async enterDemo(profileId = "pro") {
        const u = await authApi.enterDemo(profileId);
        setUser(u);
        setIsDemo(true);
        setDemoProfileId(profileId);
      },
      async switchDemoProfile(profileId) {
        const u = await authApi.enterDemo(profileId);
        setUser(u);
        setIsDemo(true);
        setDemoProfileId(profileId);
      },
      async signOut() {
        await authApi.logout();
        setUser(null);
        setIsDemo(false);
        setDemoProfileId(null);
      },
      refresh,
    }),
    [user, loading, isDemo, demoProfileId, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
