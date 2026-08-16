import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import {
  adminBootstrapExchangeHtml,
  createAdminBootstrapTicket,
} from "../../src/api/admin";
import { getAdminToken, getApiBaseUrl } from "../../src/api/client";
import { colors, spacing } from "../../src/theme";

export default function AdminPanelScreen() {
  const router = useRouter();
  const { admin, signOut } = useAuth();
  const [ready, setReady] = useState(false);
  const [exchangeHtml, setExchangeHtml] = useState<string | null>(null);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const locale = useMemo(() => {
    const raw = (admin as { locale?: string } | null)?.locale;
    if (raw === "en" || raw === "de" || raw === "sr") return raw;
    return "en";
  }, [admin]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const token = await getAdminToken();
      if (!token) {
        if (!cancelled) {
          setReady(true);
          setBootstrapError("missing_token");
        }
        return;
      }
      try {
        const { ticket, exchangeUrl } = await createAdminBootstrapTicket(locale);
        if (cancelled) return;
        setExchangeHtml(
          adminBootstrapExchangeHtml(exchangeUrl, ticket, locale),
        );
        setReady(true);
      } catch {
        if (!cancelled) {
          setBootstrapError("bootstrap_failed");
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [locale]);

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

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (bootstrapError || !exchangeHtml) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Admin session missing</Text>
        <Text style={styles.errorBody}>
          Sign in again (long-press CarCare Digital on the login screen).
        </Text>
        <Pressable
          onPress={() => router.replace("/login")}
          style={styles.signOut}
        >
          <Text style={styles.signOutText}>Back to login</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.toolbar}>
        <View style={styles.toolbarText}>
          <Text style={styles.toolbarTitle}>Admin panel</Text>
          <Text style={styles.toolbarMeta} numberOfLines={1}>
            {admin?.email ?? "Platform admin"}
          </Text>
        </View>
        <Pressable onPress={onSignOut} style={styles.signOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </View>
      <WebView
        source={{
          html: exchangeHtml,
          baseUrl: getApiBaseUrl(),
        }}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        domStorageEnabled
        javaScriptEnabled
        startInLoadingState
        setSupportMultipleWindows={false}
        renderLoading={() => (
          <View style={styles.center}>
            <ActivityIndicator color={colors.accent} size="large" />
          </View>
        )}
        onHttpError={(e) => {
          if (e.nativeEvent.statusCode === 401) {
            Alert.alert(
              "Session expired",
              "Admin login expired. Please sign in again.",
              [
                {
                  text: "OK",
                  onPress: () => {
                    void signOut().then(() => router.replace("/login"));
                  },
                },
              ],
            );
          }
        }}
        onError={() => {
          Alert.alert(
            "Connection error",
            `Could not load admin panel at ${getApiBaseUrl()}.`,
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
    padding: spacing.lg,
    gap: 10,
  },
  errorTitle: { color: colors.text, fontWeight: "700", fontSize: 16 },
  errorBody: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 8,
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
