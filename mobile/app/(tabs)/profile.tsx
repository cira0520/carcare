import { Alert, Linking, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { getApiBaseUrl } from "../../src/api/client";
import { Badge, Button, Card, Screen } from "../../src/ui";
import { colors, spacing, typography } from "../../src/theme";

export default function ProfileScreen() {
  const { user, isDemo, signOut } = useAuth();
  const webBase = getApiBaseUrl().replace(/\/$/, "");
  const locale = user?.locale || "en";

  return (
    <Screen scroll>
      <Text style={styles.label}>Account</Text>
      <Text style={styles.title}>{user?.name || "Driver"}</Text>
      <Text style={styles.meta}>{user?.email}</Text>

      <Card>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Plan</Text>
          <Badge
            label={user?.plan || "free"}
            tone={user?.plan === "free" ? "muted" : "accent"}
          />
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Mode</Text>
          <Text style={styles.rowValue}>{isDemo ? "Demo" : "Live"}</Text>
        </View>
        <View style={[styles.row, { marginBottom: 0 }]}>
          <Text style={styles.rowLabel}>API</Text>
          <Text
            style={[styles.rowValue, { flex: 1, textAlign: "right" }]}
            numberOfLines={1}
          >
            {isDemo ? "local demo data" : webBase}
          </Text>
        </View>
      </Card>

      {!isDemo ? (
        <View style={styles.links}>
          <Button
            label="Billing on web"
            variant="ghost"
            onPress={() =>
              void Linking.openURL(`${webBase}/${locale}/app/billing`)
            }
          />
          <Button
            label="Download Android APK"
            variant="ghost"
            onPress={() => void Linking.openURL(`${webBase}/apk/carcare.apk`)}
          />
        </View>
      ) : null}

      {isDemo ? (
        <Text style={styles.hint}>
          Pro plan demo — VIN, PDF, passport, fuel, marketplace, and AI included.
          Nothing is saved. Create a free account for your real garage.
        </Text>
      ) : null}

      <Button
        label={isDemo ? "Exit demo" : "Sign out"}
        variant="danger"
        onPress={() => {
          Alert.alert(isDemo ? "Exit demo?" : "Sign out?", undefined, [
            { text: "Cancel", style: "cancel" },
            {
              text: isDemo ? "Exit" : "Sign out",
              style: "destructive",
              onPress: () => void signOut(),
            },
          ]);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { ...typography.label, marginBottom: spacing.sm },
  title: { ...typography.title },
  meta: { ...typography.meta, marginTop: 6, marginBottom: spacing.lg },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    gap: 12,
  },
  rowLabel: { color: colors.muted, fontSize: 14 },
  rowValue: { color: colors.text, fontWeight: "600", fontSize: 14 },
  links: { gap: 10, marginBottom: spacing.lg },
  hint: {
    ...typography.meta,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
});
