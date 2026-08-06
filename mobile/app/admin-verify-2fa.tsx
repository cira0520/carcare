import { useLocalSearchParams, useRouter } from "expo-router";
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
import { useAuth } from "../../src/auth/AuthContext";
import { Button, Field } from "../../src/ui";
import { colors, radii, shadows, spacing, typography } from "../../src/theme";

export default function AdminVerify2faScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ ticket?: string }>();
  const { verifyAdmin2fa } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const ticket = typeof params.ticket === "string" ? params.ticket : "";

  async function onSubmit() {
    if (!ticket) {
      Alert.alert("Error", "Verification session expired. Please sign in again.");
      router.replace("/login");
      return;
    }
    setBusy(true);
    try {
      await verifyAdmin2fa(ticket, code.trim());
      router.replace("/admin");
    } catch (e) {
      Alert.alert(
        "Error",
        e instanceof Error ? e.message : "Invalid verification code",
      );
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
      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.badge}>Admin panel</Text>
          <Text style={styles.brand}>Two-factor code</Text>
          <Text style={styles.sub}>
            Enter the 6-digit code from your authenticator app.
          </Text>
          <View style={[styles.card, shadows.soft]}>
            <Field
              label="Authenticator code"
              placeholder="123456"
              keyboardType="number-pad"
              value={code}
              onChangeText={setCode}
            />
            <Button
              label={busy ? "…" : "Verify and continue"}
              onPress={onSubmit}
              disabled={busy || code.trim().length < 6}
            />
            <Pressable onPress={() => router.replace("/login")} style={styles.switchWrap}>
              <Text style={styles.switch}>Back to login</Text>
            </Pressable>
          </View>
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
  },
  badge: { ...typography.label, marginBottom: spacing.sm },
  brand: { ...typography.brand, marginBottom: 8 },
  sub: { ...typography.meta, fontSize: 15, lineHeight: 22, marginBottom: spacing.lg },
  card: {
    backgroundColor: "rgba(14,20,32,0.88)",
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    padding: spacing.lg,
  },
  switchWrap: { marginTop: spacing.md },
  switch: { color: colors.accent, textAlign: "center", fontWeight: "600" },
});
