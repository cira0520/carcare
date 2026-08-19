import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { createService } from "../../../src/api/vehicles";
import { formatApiError } from "../../../src/api/errors";
import { Badge, Button, Card, Field, Screen } from "../../../src/ui";
import { colors, radii, spacing, typography } from "../../../src/theme";

const TYPES = [
  "oil",
  "filters",
  "brakes",
  "tires",
  "small_service",
  "major_service",
  "repairs",
] as const;

export default function NewServiceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    type?: string;
    servedAt?: string;
    notes?: string;
    odometerKm?: string;
    workshop?: string;
    costTotal?: string;
    fromScan?: string;
  }>();

  const fromScan = params.fromScan === "1";
  const [type, setType] = useState(
    (params.type as (typeof TYPES)[number]) || "oil",
  );
  const [servedAt, setServedAt] = useState(
    params.servedAt || new Date().toISOString().slice(0, 10),
  );
  const [odometerKm, setOdometerKm] = useState(params.odometerKm || "0");
  const [workshop, setWorkshop] = useState(params.workshop || "");
  const [costTotal, setCostTotal] = useState(params.costTotal || "");
  const [notes, setNotes] = useState(params.notes || "");
  const [busy, setBusy] = useState(false);

  async function onSave() {
    if (!params.id) return;
    setBusy(true);
    try {
      await createService(params.id, {
        type,
        servedAt,
        odometerKm: Number(odometerKm) || 0,
        workshop: workshop || undefined,
        costTotal: costTotal ? Number(costTotal) : null,
        notes: notes || undefined,
      });
      router.replace(`/vehicle/${params.id}`);
    } catch (e) {
      Alert.alert("Error", formatApiError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll>
      {fromScan ? (
        <Card style={{ marginBottom: spacing.md }}>
          <Badge label="Review before saving" tone="accent" />
          <Text style={styles.reviewText}>
            AI extracted these fields from your receipt. Edit anything incorrect
            before saving — nothing is stored until you confirm.
          </Text>
        </Card>
      ) : null}

      <Text style={styles.label}>Type</Text>
      <View style={styles.row}>
        {TYPES.map((t) => {
          const on = type === t;
          return (
            <Pressable
              key={t}
              style={[styles.chip, on && styles.chipOn]}
              onPress={() => setType(t)}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{t}</Text>
            </Pressable>
          );
        })}
      </View>

      <Field
        label="Date (YYYY-MM-DD)"
        value={servedAt}
        onChangeText={setServedAt}
      />
      <Field
        label="Odometer (km)"
        value={odometerKm}
        onChangeText={setOdometerKm}
        keyboardType="numeric"
      />
      <Field label="Workshop" value={workshop} onChangeText={setWorkshop} />
      <Field
        label="Cost"
        value={costTotal}
        onChangeText={setCostTotal}
        keyboardType="decimal-pad"
      />
      <Field
        label="Notes"
        value={notes}
        onChangeText={setNotes}
        multiline
        style={{ minHeight: 90, textAlignVertical: "top" }}
      />

      <Button
        label={busy ? "Saving…" : fromScan ? "Confirm and save" : "Save service"}
        onPress={onSave}
        disabled={busy}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { ...typography.meta, marginBottom: 8 },
  reviewText: { ...typography.meta, marginTop: 8, lineHeight: 20 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: spacing.md },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: colors.surface,
  },
  chipOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  chipTextOn: { color: colors.accent },
});
