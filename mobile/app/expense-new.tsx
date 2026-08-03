import { useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { createExpense } from "../src/api/expenses";
import { listVehicles, type Vehicle } from "../src/api/vehicles";
import { Button, Field, Screen } from "../src/ui";
import { colors, radii, spacing, typography } from "../src/theme";

const CATEGORIES = [
  "fuel",
  "service",
  "parts",
  "registration",
  "insurance",
  "tires",
] as const;

export default function ExpenseNewScreen() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("fuel");
  const [amount, setAmount] = useState("");
  const [spentAt, setSpentAt] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void listVehicles().then((rows) => {
        const list = Array.isArray(rows) ? rows : [];
        setVehicles(list);
        setVehicleId((prev) => prev || list[0]?.id || "");
      });
    }, []),
  );

  async function onSave() {
    if (!vehicleId) {
      Alert.alert("Pick a vehicle", "Add a vehicle first.");
      return;
    }
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      Alert.alert("Amount", "Enter a positive amount.");
      return;
    }
    setSaving(true);
    try {
      await createExpense({
        vehicleId,
        spentAt,
        category,
        amount: value,
        note: note.trim() || undefined,
      });
      router.replace("/(tabs)/expenses");
    } catch (e) {
      Alert.alert("Could not save", e instanceof Error ? e.message : "Try again");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Add expense</Text>
        <Text style={styles.label}>Vehicle</Text>
        <View style={styles.chips}>
          {vehicles.map((v) => (
            <Pressable
              key={v.id}
              onPress={() => setVehicleId(v.id)}
              style={[styles.chip, vehicleId === v.id && styles.chipOn]}
            >
              <Text style={[styles.chipText, vehicleId === v.id && styles.chipTextOn]}>
                {v.make} {v.model}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, category === c && styles.chipOn]}
            >
              <Text style={[styles.chipText, category === c && styles.chipTextOn]}>{c}</Text>
            </Pressable>
          ))}
        </View>
        <Field label="Amount (EUR)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
        <Field label="Date (YYYY-MM-DD)" value={spentAt} onChangeText={setSpentAt} />
        <Field label="Note" value={note} onChangeText={setNote} placeholder="Optional" />
        <View style={styles.actions}>
          <Button label={saving ? "Saving…" : "Save expense"} onPress={() => void onSave()} disabled={saving} />
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingBottom: spacing.xl, gap: 4 },
  title: { ...typography.title, marginBottom: 12 },
  label: { ...typography.meta, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  chipOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  chipText: { color: colors.muted, fontWeight: "600", fontSize: 13, textTransform: "capitalize" },
  chipTextOn: { color: colors.accent },
  actions: { gap: 10, marginTop: 12 },
});
