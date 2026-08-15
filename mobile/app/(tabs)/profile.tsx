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
      Alert.alert(
        "Error",
        e instanceof Error ? e.message : "Could not switch demo profile",
      );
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
            label={
              isDemo && demoProfileId
                ? DEMO_PROFILES[demoProfileId].displayName
                : user?.plan || "free"
            }
            tone={user?.plan === "free" ? "muted" : "accent"}
          />
        </View>
        <View style={[styles.row, { marginBottom: 0 }]}>
          <Text style={styles.rowLabel}>Mode</Text>
          <Text style={styles.rowValue}>{isDemo ? "Demo" : "Live"}</Text>
        </View>
      </Card>

      {isDemo ? (
        <Card>
          <Text style={styles.sectionTitle}>Demo plan</Text>
          <Text style={styles.sectionSub}>
            Switch to compare Free, Plus, Pro, and Business.
          </Text>
          <View style={styles.pillRow}>
            {DEMO_PROFILE_ORDER.map((id) => {
              const profile = DEMO_PROFILES[id];
              const active = demoProfileId === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => void onSwitchDemo(id)}
                  style={[styles.pill, active && styles.pillActive]}
                >
                  <Text
                    style={[styles.pillText, active && styles.pillTextActive]}
                  >
                    {profile.displayName}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {demoProfileId ? (
            <Text style={styles.tagline}>
              {DEMO_PROFILES[demoProfileId].tagline}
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
        </View>
      ) : (
        <Button
          label="Open full demo on web"
          variant="ghost"
          onPress={() => void Linking.openURL(`${webBase}/${locale}/demo`)}
        />
      )}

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
  sectionTitle: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 4,
  },
  sectionSub: { ...typography.meta, marginBottom: 12, lineHeight: 18 },
  pillRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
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
  pillText: { color: colors.muted, fontWeight: "700", fontSize: 13 },
  pillTextActive: { color: colors.text },
  tagline: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 12,
  },
  links: { gap: 10, marginTop: 4 },
});
