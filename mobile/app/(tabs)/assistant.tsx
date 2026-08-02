import { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { listVehicles, type Vehicle } from "../../src/api/vehicles";
import { Card, Screen } from "../../src/ui";
import { colors, spacing, typography } from "../../src/theme";

export default function AssistantPickerScreen() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useFocusEffect(
    useCallback(() => {
      void listVehicles().then(setVehicles).catch(() => setVehicles([]));
    }, []),
  );

  return (
    <Screen padded={false}>
      <FlatList
        data={vehicles}
        keyExtractor={(v) => v.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.label}>AI</Text>
            <Text style={styles.title}>Car Assistant</Text>
            <Text style={styles.sub}>
              Choose a vehicle for maintenance guidance grounded in its records.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Card>
            <Text style={styles.empty}>No vehicles available.</Text>
          </Card>
        }
        renderItem={({ item }) => (
          <Card onPress={() => router.push(`/vehicle/${item.id}/assistant`)}>
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <Ionicons name="sparkles" size={18} color={colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>
                  {item.make} {item.model}
                </Text>
                <Text style={styles.meta}>
                  {item.year} · {item.currentKm.toLocaleString()} km
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingBottom: spacing.xl },
  header: { marginBottom: spacing.md },
  label: { ...typography.label },
  title: { ...typography.title, marginTop: 6 },
  sub: { ...typography.meta, marginTop: 8, lineHeight: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { color: colors.text, fontWeight: "700", fontSize: 16 },
  meta: { color: colors.muted, marginTop: 2 },
  empty: { ...typography.meta },
});
