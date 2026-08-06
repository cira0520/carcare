import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../src/auth/AuthContext";
import {
  DEMO_PROFILE_ORDER,
  DEMO_PROFILES,
  type DemoProfileId,
} from "../src/demo/data";
import { Button, Field } from "../src/ui";
import { colors, radii, shadows, spacing, typography } from "../src/theme";
import { getApiBaseUrl } from "../src/api/client";

type AccountKind = "user" | "admin";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, signUp, signInAdmin, enterDemo } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [accountKind, setAccountKind] = useState<AccountKind>("user");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const [demoProfile, setDemoProfile] = useState<DemoProfileId>("pro");

  async function onSubmit() {
    setBusy(true);
    try {
      if (accountKind === "admin") {
        const result = await signInAdmin(email, password);
        if (result.needs2fa && result.pending2faTicket) {
          router.push({
            pathname: "/admin-verify-2fa",
            params: { ticket: result.pending2faTicket },
          });
          return;
        }
        router.replace("/admin");
        return;
      }

      if (mode === "login") await signIn(email, password);
      else await signUp(email, password, name || undefined);
    } catch (e) {
      Alert.alert(
        "Error",
        e instanceof Error ? e.message : "Authentication failed",
      );
    } finally {
      setBusy(false);
    }
  }

  async function onDemo() {
    setBusy(true);
    try {
      await enterDemo(demoProfile);
    } catch (e) {
      Alert.alert("Error", e instanceof Error ? e.message : "Demo failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#0a1220", "#070a10", "#0b1020"]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(37,99,235,0.35)", "transparent", "rgba(99,102,241,0.18)"]}
        locations={[0, 0.5, 1]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.badge}>CarCare Digital</Text>
          <Text style={styles.brand}>
            {accountKind === "admin"
              ? "Admin sign in"
              : mode === "login"
                ? "Welcome back"
                : "Create account"}
          </Text>
          <Text style={styles.sub}>
            {accountKind === "admin"
              ? "Full platform admin panel on your phone — users, billing, analytics, support, and more."
              : "Your vehicle’s digital passport — track services, costs, and AI tips."}
          </Text>

          <View style={styles.kindRow}>
            <Pressable
              onPress={() => {
                setAccountKind("user");
                setMode("login");
              }}
              style={[styles.kindChip, accountKind === "user" && styles.kindChipActive]}
            >
              <Text
                style={[
                  styles.kindChipText,
                  accountKind === "user" && styles.kindChipTextActive,
                ]}
              >
                User login
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setAccountKind("admin");
                setMode("login");
              }}
              style={[styles.kindChip, accountKind === "admin" && styles.kindChipActive]}
            >
              <Text
                style={[
                  styles.kindChipText,
                  accountKind === "admin" && styles.kindChipTextActive,
                ]}
              >
                Admin login
              </Text>
            </Pressable>
          </View>

          <View style={[styles.card, shadows.soft]}>
            {accountKind === "user" && mode === "register" ? (
              <Field
                label="Name"
                placeholder="Name"
                value={name}
                onChangeText={setName}
              />
            ) : null}
            <Field
              label="Email"
              placeholder="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Field
              label="Password"
              placeholder="Password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <Button
              label={
                busy
                  ? "…"
                  : accountKind === "admin"
                    ? "Sign in to admin"
                    : mode === "login"
                      ? "Sign in"
                      : "Create account"
              }
              onPress={onSubmit}
              disabled={busy}
            />

            {accountKind === "user" ? (
              <Pressable
                onPress={() => setMode(mode === "login" ? "register" : "login")}
                style={styles.switchWrap}
              >
                <Text style={styles.switch}>
                  {mode === "login"
                    ? "Need an account? Register"
                    : "Have an account? Sign in"}
                </Text>
              </Pressable>
            ) : (
              <Text style={styles.adminHint}>
                Use the same admin credentials as on the website. 2FA is supported.
              </Text>
            )}

            {accountKind === "user" ? (
              <>
                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>or try demo</Text>
                  <View style={styles.orLine} />
                </View>

                <Text style={styles.demoTitle}>Pick a plan profile</Text>
                <Text style={styles.demoSub}>
                  Compare Free, Plus, Pro, and Business before you subscribe.
                </Text>
                <View style={styles.demoGrid}>
                  {DEMO_PROFILE_ORDER.map((id) => {
                    const profile = DEMO_PROFILES[id];
                    const selected = demoProfile === id;
                    return (
                      <Pressable
                        key={id}
                        onPress={() => setDemoProfile(id)}
                        style={[styles.demoCard, selected && styles.demoCardActive]}
                      >
                        <Text style={styles.demoCardTitle}>{profile.displayName}</Text>
                        <Text style={styles.demoCardPrice}>{profile.priceLabel}</Text>
                        <Text style={styles.demoCardHint}>{profile.hint}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Button
                  label={
                    busy ? "…" : `Enter ${DEMO_PROFILES[demoProfile].displayName} demo`
                  }
                  variant="ghost"
                  onPress={onDemo}
                  disabled={busy}
                />
              </>
            ) : null}
          </View>

          <Text style={styles.api}>
            API: {getApiBaseUrl()}
            {"\n"}
            App v1.0.1 · User + Admin login
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  inner: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  badge: {
    ...typography.label,
    marginBottom: spacing.sm,
  },
  brand: {
    ...typography.brand,
    marginBottom: 8,
  },
  sub: {
    ...typography.meta,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  kindRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: spacing.md,
  },
  kindChip: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  kindChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  kindChipText: {
    color: colors.muted,
    fontWeight: "700",
    fontSize: 13,
  },
  kindChipTextActive: {
    color: colors.text,
  },
  card: {
    backgroundColor: "rgba(14,20,32,0.88)",
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    padding: spacing.lg,
  },
  switchWrap: { marginTop: spacing.md },
  switch: {
    color: colors.accent,
    textAlign: "center",
    fontWeight: "600",
  },
  adminHint: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.md,
    textAlign: "center",
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: spacing.md,
  },
  orLine: { flex: 1, height: 1, backgroundColor: colors.border },
  orText: { color: colors.muted, fontSize: 12 },
  demoTitle: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 14,
    marginBottom: 4,
  },
  demoSub: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  demoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  demoCard: {
    width: "48%",
    flexGrow: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  demoCardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  demoCardTitle: { color: colors.text, fontWeight: "700", fontSize: 13 },
  demoCardPrice: { color: colors.accent, fontSize: 11, marginTop: 2 },
  demoCardHint: { color: colors.muted, fontSize: 10, lineHeight: 14, marginTop: 4 },
  api: {
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: spacing.lg,
  },
});
