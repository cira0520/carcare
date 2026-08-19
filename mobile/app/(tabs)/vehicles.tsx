import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { listVehicles, type Vehicle } from "../../src/api/vehicles";
import { formatApiError } from "../../src/api/errors";
import { useAuth } from "../../src/auth/AuthContext";
import { Badge, Button, Card, Screen } from "../../src/ui";
import { colors, spacing, typography } from "../../src/theme";

type VehicleListItemProps = {
  item: Vehicle;
  onPress: (id: string) => void;
};

const VehicleListItem = React.memo(function VehicleListItem({
  item,
  onPress,
}: VehicleListItemProps) {
  return (
    <Card onPress={() => onPress(item.id)}>
      <View style={styles.cardTop}>
        <View style={styles.iconWrap}>
          <Ionicons name="car-sport" size={20} color={colors.accent} />
        </View>
        <Badge label="Active" tone="success" />
      </View>
      <Text style={styles.title}>
        {item.make} {item.model}
      </Text>
      <Text style={styles.meta}>
        {item.year} · {item.currentKm.toLocaleString()} km · {item.fuel}
      </Text>
    </Card>
  );
});

export default function VehiclesScreen() {
  const router = useRouter();
  const { user, isDemo } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await listVehicles();
      setVehicles(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(formatApiError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelectVehicle = useCallback(
    (id: string) => {
      router.push(`/vehicle/${id}`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: Vehicle }) => (
      <VehicleListItem item={item} onPress={handleSelectVehicle} />
    ),
    [handleSelectVehicle],
  );

  const keyExtractor = useCallback((item: Vehicle) => item.id, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load]),
  );

  if (loading && vehicles.length === 0) {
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
        data={vehicles}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews
        windowSize={10}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={load}
            tintColor={colors.accent}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            {isDemo ? <Badge label="Demo mode" tone="accent" /> : null}
            <Text style={styles.greeting}>
              {user?.name ? `Hello, ${user.name}` : "Your garage"}
            </Text>
            <Text style={styles.sub}>
              {isDemo
                ? "Demo garage — explore freely, nothing is saved."
                : "Your vehicles and digital passport."}
            </Text>
            <Button
              label="Add vehicle"
              onPress={() => router.push("/vehicle-new")}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
          <Card>
            <Text style={styles.emptyTitle}>No vehicles yet</Text>
            <Text style={styles.empty}>
              Add your first vehicle to create its digital passport and track service history.
            </Text>
            <Button
              label="Add vehicle"
              onPress={() => router.push("/vehicle-new")}
              style={{ marginTop: 12 }}
            />
          </Card>
          ) : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingBottom: spacing.xl },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { marginBottom: spacing.md, gap: 8 },
  greeting: { ...typography.title, marginTop: 4 },
  sub: { ...typography.meta, lineHeight: 20 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { color: colors.text, fontSize: 18, fontWeight: "700" },
  meta: { color: colors.muted, marginTop: 4 },
  emptyTitle: { ...typography.section, marginBottom: 6 },
  empty: { ...typography.meta, lineHeight: 20 },
  error: { color: colors.danger, marginTop: 4 },
});
