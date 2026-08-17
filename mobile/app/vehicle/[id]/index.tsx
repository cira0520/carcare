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
  getPassport,
  getVehicle,
  listServices,
  type ServiceRecord,
  type Vehicle,
} from "../../../src/api/vehicles";
import { formatApiError } from "../../../src/api/errors";
import {
  buildAttentionItems,
  computeHistoryScore,
  nextMaintenanceHint,
  passportCompleteness,
  verificationLabel,
} from "../../../src/features/vehicle/insights";
import { Badge, Button, Card, Screen } from "../../../src/ui";
import { colors, spacing, typography } from "../../../src/theme";

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [passportEnabled, setPassportEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const [v, s, passport] = await Promise.all([
        getVehicle(id),
        listServices(id),
        getPassport(id).catch(() => null),
      ]);
      setVehicle(v);
      setServices(Array.isArray(s) ? s : []);
      setPassportEnabled(Boolean(passport?.enabled));
    } catch (e) {
      setError(formatApiError(e));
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
          <Text style={styles.error}>{error || "Vehicle not found"}</Text>
          <Button label="Retry" onPress={() => void load()} style={{ marginTop: 12 }} />
        </View>
      </Screen>
    );
  }

  const health = computeHistoryScore(services);
  const completeness = passportCompleteness(services, {
    enabled: passportEnabled,
    token: null,
    publicUrl: null,
    qrDataUrl: null,
  });
  const attention = buildAttentionItems(vehicle, services, {
    enabled: passportEnabled,
    token: null,
    publicUrl: null,
    qrDataUrl: null,
  });
  const maintenance = nextMaintenanceHint(services, vehicle.currentKm);

  return (
    <Screen padded={false}>
      <FlatList
        data={services}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>Vehicle</Text>
            <Text style={styles.title}>
              {vehicle.make} {vehicle.model}
            </Text>
            <Text style={styles.meta}>
              {vehicle.year} · {vehicle.currentKm.toLocaleString()} km
              {vehicle.vin ? ` · VIN on file` : ""}
            </Text>

            <Card style={styles.healthCard}>
              <Text style={styles.cardLabel}>Vehicle history</Text>
              <Text style={styles.healthScore}>
                {health != null ? `${health} / 100` : "—"}
              </Text>
              <Text style={styles.cardHint}>
                Based on service count and verification level — not a mechanical inspection.
              </Text>
            </Card>

            <Card style={styles.healthCard}>
              <Text style={styles.cardLabel}>Next maintenance</Text>
              <Text style={styles.cardBody}>{maintenance}</Text>
            </Card>

            <Card style={styles.healthCard}>
              <Text style={styles.cardLabel}>Digital passport</Text>
              <Text style={styles.cardBody}>
                Completeness: {completeness}%
                {!passportEnabled ? " · not enabled yet" : ""}
              </Text>
              <View style={styles.passportActions}>
                <Button
                  label="View passport"
                  onPress={() => router.push(`/vehicle/${id}/passport`)}
                  style={{ flex: 1 }}
                />
                <Button
                  label="AI assistant"
                  variant="ghost"
                  onPress={() => router.push(`/vehicle/${id}/assistant`)}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>

            {attention.length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text style={styles.section}>Needs attention</Text>
                {attention.map((item) => (
                  <Card key={item.id} style={styles.attentionCard}>
                    <Badge
                      label={item.title}
                      tone={
                        item.tone === "warning"
                          ? "warning"
                          : item.tone === "accent"
                            ? "accent"
                            : "muted"
                      }
                    />
                    <Text style={styles.attentionDetail}>{item.detail}</Text>
                  </Card>
                ))}
              </View>
            ) : null}

            <View style={styles.actions}>
              <Button
                label="Add service"
                onPress={() => router.push(`/vehicle/${id}/service-new`)}
              />
              <Button
                label="Scan receipt"
                variant="ghost"
                onPress={() => router.push("/(tabs)/scan")}
              />
            </View>

            <Text style={styles.section}>Service timeline</Text>
          </View>
        }
        ListEmptyComponent={
          <Card>
            <Text style={styles.emptyTitle}>No service history yet</Text>
            <Text style={styles.empty}>
              Add your first service or scan a receipt to start the digital passport.
            </Text>
          </Card>
        }
        renderItem={({ item }) => {
          const v = verificationLabel(item.verificationStatus);
          return (
            <Card>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{item.type.replace(/_/g, " ")}</Text>
                <Badge label={v.label} tone={v.tone} />
              </View>
              <Text style={styles.meta}>
                {item.servedAt}
                {item.odometerKm != null
                  ? ` · ${item.odometerKm.toLocaleString()} km`
                  : ""}
                {item.workshop ? ` · ${item.workshop}` : ""}
                {item.costTotal ? ` · ${item.costTotal} ${item.currency}` : ""}
              </Text>
              {item.notes ? (
                <Text style={styles.notes} numberOfLines={3}>
                  {item.notes}
                </Text>
              ) : null}
            </Card>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingBottom: spacing.xl },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  header: { marginBottom: spacing.sm, gap: 10 },
  eyebrow: { ...typography.label },
  title: { ...typography.title, marginTop: 4 },
  meta: { color: colors.muted, marginTop: 2 },
  healthCard: { marginTop: 4 },
  cardLabel: { ...typography.label, marginBottom: 6 },
  healthScore: { fontSize: 28, fontWeight: "800", color: colors.text },
  cardHint: { ...typography.meta, marginTop: 6, lineHeight: 18 },
  cardBody: { color: colors.text, lineHeight: 20 },
  passportActions: { flexDirection: "row", gap: 8, marginTop: 12 },
  sectionBlock: { gap: 8, marginTop: 4 },
  section: { ...typography.section, marginTop: 8, marginBottom: 4 },
  attentionCard: { gap: 8 },
  attentionDetail: { ...typography.meta, lineHeight: 18 },
  actions: { gap: 10, marginVertical: 8 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  cardTitle: { color: colors.text, fontWeight: "700", textTransform: "capitalize", flex: 1 },
  notes: { color: colors.muted, marginTop: 6, fontSize: 13 },
  emptyTitle: { ...typography.section, marginBottom: 6 },
  empty: { ...typography.meta, lineHeight: 20 },
  error: { color: colors.danger, textAlign: "center" },
});
