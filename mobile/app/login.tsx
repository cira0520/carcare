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

/** Bump this on every APK so you can verify the installed build. */
const APP_BUILD = "1.0.3-admin";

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
              ? "Admin panel"
              : mode === "login"
                ? "Welcome back"
                : "Create account"}
          </Text>
          <Text style={styles.sub}>
            {accountKind === "admin"
              ? "Platform admin — users, billing, analytics, support."
              : "Digital vehicle passport — services, costs, and AI tips."}
          </Text>

          {/* High-visibility mode switch — do not remove */}
          <Text style={styles.switchLabel}>Choose login type</Text>
          <View style={styles.kindRow}>
            <Pressable
              onPress={() => {
                setAccountKind("user");
                setMode("login");
              }}
              style={[
                styles.kindChip,
                accountKind === "user" && styles.kindChipActiveUser,
              ]}
            >
              <Text
                style={[
                  styles.kindChipText,
                  accountKind === "user" && styles.kindChipTextActive,
                ]}
              >
                User
              </Text>
              <Text style={styles.kindChipHint}>Driver / workshop</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setAccountKind("admin");
                setMode("login");
              }}
              style={[
                styles.kindChip,
                styles.kindChipAdmin,
                accountKind === "admin" && styles.kindChipActiveAdmin,
              ]}
            >
              <Text
                style={[
                  styles.kindChipText,
                  styles.kindChipTextAdmin,
                  accountKind === "admin" && styles.kindChipTextActive,
                ]}
              >
                ADMIN
              </Text>
              <Text style={styles.kindChipHint}>Platform panel</Text>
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
                    ? "Sign in to Admin panel"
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
                Use the same admin email/password as on the website
                (carcaredigital.com/admin/login). 2FA supported.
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

                <Pressable
                  onPress={() => {
                    setAccountKind("admin");
                    setMode("login");
                  }}
                  style={styles.adminLinkWrap}
                >
                  <Text style={styles.adminLink}>
                    Need the platform Admin panel? Tap here →
                  </Text>
                </Pressable>
              </>
            ) : null}
          </View>

          <Text style={styles.api}>
            API: {getApiBaseUrl()}
            {"\n"}
            Build {APP_BUILD} · User + ADMIN panel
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
    marginBottom: spacing.md,
  },
  switchLabel: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 13,
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  kindRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: spacing.lg,
  },
  kindChip: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  kindChipAdmin: {
    borderColor: "#F59E0B",
  },
  kindChipActiveUser: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  kindChipActiveAdmin: {
    borderColor: "#F59E0B",
    backgroundColor: "rgba(245,158,11,0.18)",
  },
  kindChipText: {
    color: colors.muted,
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.4,
  },
  kindChipTextAdmin: {
    color: "#FBBF24",
  },
  kindChipTextActive: {
    color: colors.text,
  },
  kindChipHint: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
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
  adminLinkWrap: {
    marginTop: spacing.lg,
    paddingVertical: 10,
  },
  adminLink: {
    color: "#FBBF24",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 13,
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
