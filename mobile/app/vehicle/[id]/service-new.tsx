import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { createService } from "../../../src/api/vehicles";
import { colors, spacing } from "../../../src/theme";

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
  }>();

  const [type, setType] = useState(
    (params.type as (typeof TYPES)[number]) || "oil",
  );
  const [servedAt, setServedAt] = useState(
    params.servedAt || new Date().toISOString().slice(0, 10),
  );
  const [odometerKm, setOdometerKm] = useState(params.odometerKm || "0");
  const [workshop, setWorkshop] = useState("");
  const [costTotal, setCostTotal] = useState("");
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
      Alert.alert("Error", e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: spacing.md }}>
      <Text style={styles.label}>Type</Text>
      <View style={styles.row}>
        {TYPES.map((t) => (
          <Pressable
            key={t}
            style={[styles.chip, type === t && styles.chipOn]}
            onPress={() => setType(t)}
          >
            <Text style={styles.chipText}>{t}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={servedAt}
        onChangeText={setServedAt}
        placeholderTextColor={colors.muted}
      />
      <Text style={styles.label}>Odometer (km)</Text>
      <TextInput
        style={styles.input}
        value={odometerKm}
        onChangeText={setOdometerKm}
        keyboardType="numeric"
        placeholderTextColor={colors.muted}
      />
      <Text style={styles.label}>Workshop</Text>
      <TextInput
        style={styles.input}
        value={workshop}
        onChangeText={setWorkshop}
        placeholderTextColor={colors.muted}
      />
      <Text style={styles.label}>Cost</Text>
      <TextInput
        style={styles.input}
        value={costTotal}
        onChangeText={setCostTotal}
        keyboardType="decimal-pad"
        placeholderTextColor={colors.muted}
      />
      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, { minHeight: 90, textAlignVertical: "top" }]}
        value={notes}
        onChangeText={setNotes}
        multiline
        placeholderTextColor={colors.muted}
      />

      <Pressable
        style={[styles.btn, busy && { opacity: 0.6 }]}
        onPress={onSave}
        disabled={busy}
      >
        <Text style={styles.btnText}>{busy ? "Saving…" : "Save service"}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  label: { color: colors.muted, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    color: colors.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipOn: { borderColor: colors.accent, backgroundColor: colors.surface },
  chipText: { color: colors.text, fontSize: 12 },
  btn: {
    marginTop: 20,
    backgroundColor: colors.accent,
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
