import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuth } from "../src/auth/AuthContext";
import { colors, spacing } from "../src/theme";
import { getApiBaseUrl } from "../src/api/client";

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setBusy(true);
    try {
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

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.brand}>CarCare Digital</Text>
      <Text style={styles.sub}>Your car’s digital history — mobile</Text>

      {mode === "register" ? (
        <TextInput
          style={styles.input}
          placeholder="Name"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
        />
      ) : null}
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={colors.muted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Pressable
        style={[styles.btn, busy && { opacity: 0.6 }]}
        onPress={onSubmit}
        disabled={busy}
      >
        <Text style={styles.btnText}>
          {busy ? "…" : mode === "login" ? "Sign in" : "Create account"}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => setMode(mode === "login" ? "register" : "login")}
      >
        <Text style={styles.switch}>
          {mode === "login"
            ? "Need an account? Register"
            : "Have an account? Sign in"}
        </Text>
      </Pressable>

      <Text style={styles.api}>API: {getApiBaseUrl()}</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: "center",
    padding: spacing.lg,
  },
  brand: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 8,
  },
  sub: { color: colors.muted, marginBottom: spacing.lg },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    color: colors.text,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  btnText: { color: "#fff", fontWeight: "700" },
  switch: {
    color: colors.accent,
    textAlign: "center",
    marginTop: spacing.md,
  },
  api: {
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: spacing.lg,
  },
});
