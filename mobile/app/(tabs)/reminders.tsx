import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { listReminders, type Reminder } from "../../src/api/reminders";
import { useAuth } from "../../src/auth/AuthContext";
import { Badge, Button, Card, Screen } from "../../src/ui";
import { colors, spacing, typography } from "../../src/theme";

export default function RemindersScreen() {
  const router = useRouter();
  const { isDemo } = useAuth();
  const [items, setItems] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await listReminders();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load]),
  );

  if (loading && items.length === 0) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.accent} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            {isDemo ? <Badge label="Demo mode" tone="accent" /> : null}
            <Text style={styles.title}>Reminders</Text>
            <Text style={styles.sub}>Service windows by date or mileage.</Text>
            <Button label="Add reminder" onPress={() => router.push("/reminder-new")} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <Card>
            <Text style={styles.emptyTitle}>No reminders</Text>
            <Text style={styles.empty}>Schedule oil, inspection, or insurance renewals.</Text>
          </Card>
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <Text style={styles.cardTitle}>{item.title || item.type}</Text>
              <Badge
                label={item.urgency || item.status}
                tone={item.urgency === "overdue" ? "warning" : "accent"}
              />
            </View>
            <Text style={styles.meta}>
              {item.vehicleMake
                ? `${item.vehicleMake} ${item.vehicleModel || ""} · `
                : ""}
              {item.dueDate ? `due ${item.dueDate}` : ""}
              {item.dueKm != null ? ` · ${item.dueKm.toLocaleString()} km` : ""}
            </Text>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingBottom: spacing.xl, gap: 10 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { gap: 10, marginBottom: 8 },
  title: { ...typography.title },
  sub: { ...typography.meta, lineHeight: 20 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "center" },
  cardTitle: { color: colors.text, fontWeight: "700", fontSize: 16, flex: 1, textTransform: "capitalize" },
  meta: { color: colors.muted, marginTop: 6 },
  emptyTitle: { ...typography.section, marginBottom: 6 },
  empty: { ...typography.meta },
  error: { color: colors.danger },
});
