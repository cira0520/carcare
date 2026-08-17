import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../src/auth/AuthContext";
import { ErrorBoundary } from "../src/components/ErrorBoundary";
import { colors } from "../src/theme";

function AuthGate({ children }: { children: React.ReactNode }) {
  const { mode, user, admin, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const root = segments[0];
    const inLogin = root === "login";
    const inAdminVerify = root === "admin-verify-2fa";
    const inAdmin = root === "admin";

    if (mode === "admin" && admin) {
      if (inLogin || inAdminVerify) {
        router.replace("/admin");
      }
      return;
    }

    if (mode === "user" && user) {
      if (inLogin || inAdmin || inAdminVerify) {
        router.replace("/(tabs)/vehicles");
      }
      return;
    }

    // Allow admin 2FA + stay on login while unauthenticated
    if (!inLogin && !inAdminVerify) {
      router.replace("/login");
    }
  }, [mode, user, admin, loading, segments, router]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.bg,
        }}
      >
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StatusBar style="light" />
        <AuthGate>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: "700" },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen
            name="admin-verify-2fa"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="admin/index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="vehicle-new" options={{ title: "Add vehicle" }} />
          <Stack.Screen name="expense-new" options={{ title: "Add expense" }} />
          <Stack.Screen name="reminder-new" options={{ title: "Add reminder" }} />
          <Stack.Screen
            name="vehicle/[id]/index"
            options={{ title: "Vehicle" }}
          />
          <Stack.Screen
            name="vehicle/[id]/service-new"
            options={{ title: "Add service" }}
          />
          <Stack.Screen
            name="vehicle/[id]/passport"
            options={{ title: "QR passport" }}
          />
          <Stack.Screen
            name="vehicle/[id]/assistant"
            options={{ title: "AI assistant" }}
          />
        </Stack>
      </AuthGate>
    </AuthProvider>
    </ErrorBoundary>
  );
}
