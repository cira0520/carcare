import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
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
import { colors, spacing } from "../../../src/theme";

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
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!vehicle) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || "Not found"}</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Text style={styles.title}>
        {vehicle.make} {vehicle.model}
      </Text>
      <Text style={styles.meta}>
        {vehicle.year} · {vehicle.currentKm.toLocaleString()} km
        {vehicle.vin ? ` · ${vehicle.vin}` : ""}
      </Text>

      <View style={styles.actions}>
        <Pressable
          style={styles.btn}
          onPress={() => router.push(`/vehicle/${id}/service-new`)}
        >
          <Text style={styles.btnText}>Add service</Text>
        </Pressable>
        <Pressable
          style={styles.btnAlt}
          onPress={() => router.push(`/vehicle/${id}/passport`)}
        >
          <Text style={styles.btnText}>QR passport</Text>
        </Pressable>
        <Pressable
          style={styles.btnAlt}
          onPress={() => router.push(`/vehicle/${id}/assistant`)}
        >
          <Text style={styles.btnText}>AI assistant</Text>
        </Pressable>
      </View>

      <Text style={styles.section}>Service history</Text>
      <FlatList
        data={services}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>No services logged yet.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {item.type} · {item.servedAt}
            </Text>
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
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  title: { color: colors.text, fontSize: 26, fontWeight: "700" },
  meta: { color: colors.muted, marginTop: 4 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 16 },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  btnAlt: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  btnText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  section: {
    color: colors.text,
    fontWeight: "600",
    marginBottom: 8,
    fontSize: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 8,
  },
  cardTitle: { color: colors.text, fontWeight: "600" },
  notes: { color: colors.muted, marginTop: 4, fontSize: 13 },
  empty: { color: colors.muted },
  error: { color: colors.danger },
});
