import { Alert, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { getApiBaseUrl } from "../../src/api/client";
import {
  DEMO_PROFILE_ORDER,
  DEMO_PROFILES,
  type DemoProfileId,
} from "../../src/demo/data";
import { Badge, Button, Card, Screen } from "../../src/ui";
import { colors, spacing, typography } from "../../src/theme";

export default function ProfileScreen() {
  const { user, isDemo, demoProfileId, switchDemoProfile, signOut } = useAuth();
  const webBase = getApiBaseUrl().replace(/\/$/, "");
  const locale = user?.locale || "en";

  async function onSwitchDemo(id: DemoProfileId) {
    try {
      await switchDemoProfile(id);
    } catch (e) {
      Alert.alert("Error", e instanceof Error ? e.message : "Could not switch demo profile");
    }
  }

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

      {isDemo ? (
        <Card>
          <Text style={styles.sectionTitle}>Compare demo profiles</Text>
          <Text style={styles.sectionSub}>
            Switch instantly to see what each paid plan unlocks.
          </Text>
          <View style={styles.demoGrid}>
            {DEMO_PROFILE_ORDER.map((id) => {
              const profile = DEMO_PROFILES[id];
              const active = demoProfileId === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => void onSwitchDemo(id)}
                  style={[styles.demoChip, active && styles.demoChipActive]}
                >
                  <Text style={[styles.demoChipTitle, active && styles.demoChipTitleActive]}>
                    {profile.displayName}
                  </Text>
                  <Text style={styles.demoChipHint}>{profile.hint}</Text>
                </Pressable>
              );
            })}
          </View>
          {demoProfileId === "business" ? (
            <Text style={styles.businessNote}>
              Business is a workshop portal on the web — customers, work orders, team seats, and B2B AI.
            </Text>
          ) : null}
        </Card>
      ) : null}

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
      ) : (
        <Button
          label="Open full demo on web"
          variant="ghost"
          onPress={() => void Linking.openURL(`${webBase}/${locale}/demo`)}
        />
      )}

      {isDemo ? (
        <Text style={styles.hint}>
          Demo data is not saved. Switch profiles above or create a free account for your real garage.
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
  sectionTitle: { color: colors.text, fontWeight: "700", fontSize: 15, marginBottom: 4 },
  sectionSub: { ...typography.meta, marginBottom: 12, lineHeight: 18 },
  demoGrid: { gap: 8 },
  demoChip: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  demoChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  demoChipTitle: { color: colors.text, fontWeight: "700" },
  demoChipTitleActive: { color: colors.accent },
  demoChipHint: { color: colors.muted, fontSize: 12, marginTop: 4, lineHeight: 16 },
  businessNote: { ...typography.meta, marginTop: 12, lineHeight: 18 },
  links: { gap: 10, marginBottom: spacing.lg },
  hint: {
    ...typography.meta,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
});
