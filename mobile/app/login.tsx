import { useRouter } from "expo-router";
import { useRef, useState } from "react";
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

type AccountKind = "user" | "admin";

const APP_BUILD = "1.0.5";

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
  const brandTaps = useRef(0);
  const brandTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function revealAdmin() {
    setAccountKind("admin");
    setMode("login");
    brandTaps.current = 0;
  }

  function onBrandPress() {
    // Hidden admin entry: tap brand 5× quickly
    brandTaps.current += 1;
    if (brandTapTimer.current) clearTimeout(brandTapTimer.current);
    brandTapTimer.current = setTimeout(() => {
      brandTaps.current = 0;
    }, 1400);
    if (brandTaps.current >= 5) {
      revealAdmin();
    }
  }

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

  const selected = DEMO_PROFILES[demoProfile];
  const isAdmin = accountKind === "admin";

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#0a1220", "#070a10", "#0b1020"]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(37,99,235,0.28)", "transparent", "rgba(56,189,248,0.08)"]}
        locations={[0, 0.55, 1]}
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
          <Pressable onPress={onBrandPress} onLongPress={revealAdmin}>
            <Text style={styles.badge}>CarCare Digital</Text>
          </Pressable>
          <Text style={styles.brand}>
            {isAdmin
              ? "Admin"
              : mode === "login"
                ? "Welcome back"
                : "Create account"}
          </Text>
          <Text style={styles.sub}>
            {isAdmin
              ? "Platform credentials"
              : "Your vehicle’s digital passport."}
          </Text>

          <View style={[styles.card, shadows.soft]}>
            {isAdmin ? (
              <Text style={styles.adminBanner}>Admin session</Text>
            ) : null}

            {!isAdmin && mode === "register" ? (
              <Field
                label="Name"
                placeholder="Name"
                value={name}
                onChangeText={setName}
              />
            ) : null}
            <Field
              label="Email"
              placeholder="you@email.com"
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
                  : isAdmin
                    ? "Sign in"
                    : mode === "login"
                      ? "Sign in"
                      : "Create account"
              }
              onPress={onSubmit}
              disabled={busy}
            />

            {isAdmin ? (
              <Pressable
                onPress={() => setAccountKind("user")}
                style={styles.switchWrap}
              >
                <Text style={styles.switch}>Back to user login</Text>
              </Pressable>
            ) : (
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
            )}
          </View>

          {!isAdmin ? (
            <View style={styles.demoBlock}>
              <Text style={styles.demoHeading}>Try a demo</Text>
              <Text style={styles.demoSub}>
                One tap — sample garage for that plan.
              </Text>

              <View style={styles.pillRow}>
                {DEMO_PROFILE_ORDER.map((id) => {
                  const active = demoProfile === id;
                  return (
                    <Pressable
                      key={id}
                      onPress={() => setDemoProfile(id)}
                      style={[styles.pill, active && styles.pillActive]}
                    >
                      <Text
                        style={[styles.pillText, active && styles.pillTextActive]}
                      >
                        {DEMO_PROFILES[id].displayName}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.demoSummary}>
                <Text style={styles.demoSummaryTitle}>
                  {selected.displayName}
                  <Text style={styles.demoSummaryPrice}>
                    {"  "}
                    {selected.priceLabel}
                  </Text>
                </Text>
                <Text style={styles.demoSummaryHint}>{selected.tagline}</Text>
              </View>

              <Button
                label={busy ? "…" : `Enter ${selected.displayName} demo`}
                variant="ghost"
                onPress={onDemo}
                disabled={busy}
              />
            </View>
          ) : null}

          <Text style={styles.build}>v{APP_BUILD}</Text>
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  badge: {
    ...typography.label,
    marginBottom: spacing.sm,
  },
  brand: {
    ...typography.brand,
    marginBottom: 6,
  },
  sub: {
    ...typography.meta,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: "rgba(14,20,32,0.9)",
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    padding: spacing.lg,
  },
  adminBanner: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 12,
  },
  switchWrap: { marginTop: spacing.md },
  switch: {
    color: colors.accent,
    textAlign: "center",
    fontWeight: "600",
  },
  demoBlock: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
  },
  demoHeading: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 4,
  },
  demoSub: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  pillActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  pillText: {
    color: colors.muted,
    fontWeight: "700",
    fontSize: 13,
  },
  pillTextActive: {
    color: colors.text,
  },
  demoSummary: {
    marginBottom: 14,
    paddingVertical: 4,
  },
  demoSummaryTitle: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 15,
  },
  demoSummaryPrice: {
    color: colors.accent,
    fontWeight: "600",
    fontSize: 14,
  },
  demoSummaryHint: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  build: {
    color: "rgba(147,160,180,0.55)",
    fontSize: 11,
    textAlign: "center",
    marginTop: spacing.lg,
  },
});
