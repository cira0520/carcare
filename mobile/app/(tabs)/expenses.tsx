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
import { listExpenses, type Expense } from "../../src/api/expenses";
import { useAuth } from "../../src/auth/AuthContext";
import { Badge, Button, Card, Screen } from "../../src/ui";
import { colors, spacing, typography } from "../../src/theme";

export default function ExpensesScreen() {
  const router = useRouter();
  const { isDemo } = useAuth();
  const [items, setItems] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await listExpenses();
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
            <Text style={styles.title}>Ownership costs</Text>
            <Text style={styles.sub}>Fuel, service, insurance — same ledger as the web.</Text>
            <Button label="Add expense" onPress={() => router.push("/expense-new")} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <Card>
            <Text style={styles.emptyTitle}>No expenses yet</Text>
            <Text style={styles.empty}>Log fuel and repairs to see yearly spend.</Text>
          </Card>
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <Text style={styles.cardTitle}>{item.category}</Text>
              <Text style={styles.amount}>
                {item.amount.toLocaleString()} {item.currency}
              </Text>
            </View>
            <Text style={styles.meta}>
              {item.spentAt}
              {item.vehicleMake
                ? ` · ${item.vehicleMake} ${item.vehicleModel || ""}`
                : ""}
            </Text>
            {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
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
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  cardTitle: { color: colors.text, fontWeight: "700", fontSize: 16, textTransform: "capitalize" },
  amount: { color: colors.accent, fontWeight: "700" },
  meta: { color: colors.muted, marginTop: 6 },
  note: { color: colors.muted, marginTop: 4, fontSize: 13 },
  emptyTitle: { ...typography.section, marginBottom: 6 },
  empty: { ...typography.meta },
  error: { color: colors.danger },
});
