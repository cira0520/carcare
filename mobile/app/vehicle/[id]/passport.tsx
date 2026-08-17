import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { formatApiError } from "../../../src/api/errors";
import {
  enablePassport,
  getPassport,
  getVehicle,
  listServices,
  type PassportState,
  type ServiceRecord,
  type Vehicle,
} from "../../../src/api/vehicles";
import {
  passportCompleteness,
  passportMissingItems,
} from "../../../src/features/vehicle/insights";
import { Button, Card, Screen } from "../../../src/ui";
import { colors, radii, spacing, typography } from "../../../src/theme";

export default function PassportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [state, setState] = useState<PassportState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const [v, s, passport] = await Promise.all([
        getVehicle(id),
        listServices(id),
        getPassport(id),
      ]);
      setVehicle(v);
      setServices(Array.isArray(s) ? s : []);
      setState(passport);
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

  async function onEnable() {
    if (!id) return;
    setBusy(true);
    try {
      setState(await enablePassport(id));
    } catch (e) {
      setError(formatApiError(e));
    } finally {
      setBusy(false);
    }
  }

  const completeness = passportCompleteness(services, state);
  const missing = passportMissingItems(services, state, vehicle);

  if (loading) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      </Screen>
    );
  }

  if (error && !state) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <Button label="Retry" onPress={() => void load()} style={{ marginTop: 12 }} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={styles.label}>Digital passport</Text>
      <Text style={styles.title}>Share vehicle history</Text>
      <Text style={styles.sub}>
        Buyers and workshops see only what you publish — never your login or private files.
      </Text>

      <Card>
        <Text style={styles.cardLabel}>Passport completeness</Text>
        <Text style={styles.score}>{completeness}%</Text>
        {missing.length > 0 ? (
          <View style={styles.missingBlock}>
            <Text style={styles.missingTitle}>To improve:</Text>
            {missing.map((item) => (
              <Text key={item} style={styles.missingItem}>
                • {item}
              </Text>
            ))}
          </View>
        ) : (
          <Text style={styles.meta}>Your passport is ready to share.</Text>
        )}
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        {!state?.enabled || !state.qrDataUrl ? (
          <>
            <Text style={styles.meta}>
              Publish to generate a QR code and shareable link. You can revoke access anytime.
            </Text>
            <Button
              label={busy ? "Enabling…" : "Publish passport"}
              onPress={onEnable}
              disabled={busy}
              style={{ marginTop: spacing.md }}
            />
          </>
        ) : (
          <>
            <Image
              source={{ uri: state.qrDataUrl }}
              style={styles.qr}
              resizeMode="contain"
            />
            {state.publicUrl ? (
              <View style={styles.actions}>
                <Button
                  label="View passport"
                  onPress={() => void Linking.openURL(state.publicUrl!)}
                />
                <Button
                  label="Share link"
                  variant="ghost"
                  onPress={() =>
                    void Share.share({
                      message: state.publicUrl || "",
                      url: state.publicUrl || undefined,
                    })
                  }
                />
              </View>
            ) : null}
            <Text style={styles.url} selectable>
              {state.publicUrl}
            </Text>
            <Text style={styles.meta}>
              QR contains only the public link — no login tokens.
            </Text>
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  label: { ...typography.label },
  title: { ...typography.title, marginTop: 6 },
  sub: { ...typography.meta, marginTop: 8, marginBottom: spacing.lg, lineHeight: 20 },
  cardLabel: { ...typography.label, marginBottom: 6 },
  score: { fontSize: 32, fontWeight: "800", color: colors.text },
  missingBlock: { marginTop: 10, gap: 4 },
  missingTitle: { ...typography.meta, fontWeight: "600", color: colors.text },
  missingItem: { ...typography.meta, lineHeight: 18 },
  meta: { ...typography.meta, marginTop: 8, lineHeight: 18 },
  qr: {
    width: 220,
    height: 220,
    alignSelf: "center",
    backgroundColor: colors.white,
    borderRadius: radii.md,
  },
  actions: { gap: 10, marginTop: spacing.md },
  url: { color: colors.muted, marginTop: 12, fontSize: 12 },
  error: { color: colors.danger, textAlign: "center" },
});
