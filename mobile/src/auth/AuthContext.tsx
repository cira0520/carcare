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
import { DEMO_TOKEN } from "../demo/data";

type AuthContextValue = {
  user: MobileUser | null;
  loading: boolean;
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  enterDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const refresh = useCallback(async () => {
    const token = await getToken();
    if (!token) {
      setUser(null);
      setIsDemo(false);
      return;
    }
    try {
      const me = await authApi.me();
      setUser(me);
      setIsDemo(token === DEMO_TOKEN);
    } catch {
      await setToken(null);
      setUser(null);
      setIsDemo(false);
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
      async signIn(email, password) {
        const u = await authApi.login(email.trim(), password);
        setUser(u);
        setIsDemo(false);
      },
      async signUp(email, password, name) {
        const u = await authApi.register({
          email: email.trim(),
          password,
          name,
        });
        setUser(u);
        setIsDemo(false);
      },
      async enterDemo() {
        const u = await authApi.enterDemo();
        setUser(u);
        setIsDemo(true);
      },
      async signOut() {
        await authApi.logout();
        setUser(null);
        setIsDemo(false);
      },
      refresh,
    }),
    [user, loading, isDemo, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
