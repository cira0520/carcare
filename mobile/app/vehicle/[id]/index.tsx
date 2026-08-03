import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import {
  getVehicle,
  listServices,
  type ServiceRecord,
  type Vehicle,
} from "../../../src/api/vehicles";
import { Badge, Button, Card, Screen } from "../../../src/ui";
import { colors, spacing, typography } from "../../../src/theme";

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const [v, s] = await Promise.all([getVehicle(id), listServices(id)]);
      setVehicle(v);
      setServices(Array.isArray(s) ? s : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load]),
  );

  if (loading && !vehicle) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      </Screen>
    );
  }

  if (!vehicle) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.error}>{error || "Not found"}</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={services}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Badge label="Vehicle passport ready" />
            <Text style={styles.title}>
              {vehicle.make} {vehicle.model}
            </Text>
            <Text style={styles.meta}>
              {vehicle.year} · {vehicle.currentKm.toLocaleString()} km
              {vehicle.vin ? ` · ${vehicle.vin}` : ""}
            </Text>

            <View style={styles.actions}>
              <Button
                label="Add service"
                onPress={() => router.push(`/vehicle/${id}/service-new`)}
                style={{ flexGrow: 1 }}
              />
              <Button
                label="QR passport"
                variant="ghost"
                onPress={() => router.push(`/vehicle/${id}/passport`)}
                style={{ flexGrow: 1 }}
              />
              <Button
                label="AI assistant"
                variant="ghost"
                onPress={() => router.push(`/vehicle/${id}/assistant`)}
                style={{ flexGrow: 1 }}
              />
              <Button
                label="Log expense"
                variant="ghost"
                onPress={() => router.push("/expense-new")}
                style={{ flexGrow: 1 }}
              />
              <Button
                label="Add reminder"
                variant="ghost"
                onPress={() => router.push("/reminder-new")}
                style={{ flexGrow: 1 }}
              />
            </View>

            <Text style={styles.section}>Service history</Text>
          </View>
        }
        ListEmptyComponent={
          <Card>
            <Text style={styles.empty}>No services logged yet.</Text>
          </Card>
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle}>{item.type}</Text>
              <Badge label={item.servedAt} tone="muted" />
            </View>
            <Text style={styles.meta}>
              {item.odometerKm != null
                ? `${item.odometerKm.toLocaleString()} km`
                : "—"}
              {item.workshop ? ` · ${item.workshop}` : ""}
              {item.costTotal ? ` · ${item.costTotal} ${item.currency}` : ""}
            </Text>
            {item.notes ? (
              <Text style={styles.notes} numberOfLines={2}>
                {item.notes}
              </Text>
            ) : null}
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingBottom: spacing.xl },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { marginBottom: spacing.sm },
  title: { ...typography.title, marginTop: 10 },
  meta: { color: colors.muted, marginTop: 4 },
  actions: { gap: 10, marginVertical: 16 },
  section: { ...typography.section, marginBottom: 8, marginTop: 4 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  cardTitle: { color: colors.text, fontWeight: "700", textTransform: "capitalize" },
  notes: { color: colors.muted, marginTop: 6, fontSize: 13 },
  empty: { color: colors.muted },
  error: { color: colors.danger },
});
