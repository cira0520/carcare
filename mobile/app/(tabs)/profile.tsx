import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { getApiBaseUrl } from "../../src/api/client";
import { colors, spacing } from "../../src/theme";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  return (
    <View style={styles.root}>
      <Text style={styles.title}>{user?.name || "Driver"}</Text>
      <Text style={styles.meta}>{user?.email}</Text>
      <Text style={styles.meta}>Plan: {user?.plan}</Text>
      <Text style={styles.meta}>API: {getApiBaseUrl()}</Text>

      <Pressable
        style={styles.btn}
        onPress={() => {
          Alert.alert("Sign out?", undefined, [
            { text: "Cancel", style: "cancel" },
            {
              text: "Sign out",
              style: "destructive",
              onPress: () => void signOut(),
            },
          ]);
        }}
      >
        <Text style={styles.btnText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg },
  title: { color: colors.text, fontSize: 24, fontWeight: "700" },
  meta: { color: colors.muted, marginTop: 6 },
  btn: {
    marginTop: spacing.lg,
    backgroundColor: colors.danger,
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
