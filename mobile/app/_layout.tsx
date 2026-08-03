import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../src/auth/AuthContext";
import { colors } from "../src/theme";

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuth = segments[0] === "login";
    if (!user && !inAuth) router.replace("/login");
    if (user && inAuth) router.replace("/(tabs)/vehicles");
  }, [user, loading, segments, router]);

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
  );
}
