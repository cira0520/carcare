import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { WebView } from "react-native-webview";
import { useAuth } from "../../src/auth/AuthContext";
import { adminBootstrapUrl } from "../../src/api/admin";
import { getAdminToken, getApiBaseUrl } from "../../src/api/client";
import { colors, spacing, typography } from "../../src/theme";

export default function AdminPanelScreen() {
  const router = useRouter();
  const { admin, signOut } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void (async () => {
      setToken(await getAdminToken());
      setReady(true);
    })();
  }, []);

  const bootstrapUrl = adminBootstrapUrl("sr");

  const onSignOut = useCallback(async () => {
    Alert.alert("Sign out", "Leave the admin panel?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/login");
        },
      },
    ]);
  }, [router, signOut]);

  if (!ready || !token) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.toolbar}>
        <View style={styles.toolbarText}>
          <Text style={styles.toolbarTitle}>Admin panel</Text>
          <Text style={styles.toolbarMeta} numberOfLines={1}>
            {admin?.email}
          </Text>
        </View>
        <Pressable onPress={onSignOut} style={styles.signOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </View>
      <WebView
        source={{
          uri: bootstrapUrl,
          headers: { Authorization: `Bearer ${token}` },
        }}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        domStorageEnabled
        javaScriptEnabled
        startInLoadingState
        renderLoading={() => (
          <View style={styles.center}>
            <ActivityIndicator color={colors.accent} size="large" />
          </View>
        )}
        onError={() => {
          Alert.alert(
            "Connection error",
            `Could not load admin panel at ${getApiBaseUrl()}. Check API URL and network.`,
          );
        }}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  toolbarText: { flex: 1, minWidth: 0 },
  toolbarTitle: { color: colors.text, fontWeight: "700", fontSize: 15 },
  toolbarMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  signOut: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  signOutText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  webview: { flex: 1, backgroundColor: colors.bg },
});
