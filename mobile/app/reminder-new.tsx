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
import { createReminder } from "../src/api/reminders";
import { listVehicles, type Vehicle } from "../src/api/vehicles";
import { Button, Field, Screen } from "../src/ui";
import { colors, radii, spacing, typography } from "../src/theme";

const TYPES = ["oil_change", "service", "tires", "registration"] as const;
const TRIGGERS = ["mileage", "date", "both"] as const;

export default function ReminderNewScreen() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("oil_change");
  const [title, setTitle] = useState("");
  const [triggerMode, setTriggerMode] =
    useState<(typeof TRIGGERS)[number]>("mileage");
  const [dueDate, setDueDate] = useState("");
  const [dueKm, setDueKm] = useState("");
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
    if ((triggerMode === "date" || triggerMode === "both") && !dueDate) {
      Alert.alert("Due date", "Enter YYYY-MM-DD.");
      return;
    }
    if ((triggerMode === "mileage" || triggerMode === "both") && !dueKm) {
      Alert.alert("Due km", "Enter target mileage.");
      return;
    }
    setSaving(true);
    try {
      await createReminder({
        vehicleId,
        type,
        title: title.trim() || undefined,
        triggerMode,
        dueDate: dueDate || undefined,
        dueKm: dueKm ? Number(dueKm) : null,
      });
      router.replace("/(tabs)/reminders");
    } catch (e) {
      Alert.alert("Could not save", e instanceof Error ? e.message : "Try again");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Add reminder</Text>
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
        <Text style={styles.label}>Type</Text>
        <View style={styles.chips}>
          {TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={[styles.chip, type === t && styles.chipOn]}
            >
              <Text style={[styles.chipText, type === t && styles.chipTextOn]}>
                {t.replace("_", " ")}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Trigger</Text>
        <View style={styles.chips}>
          {TRIGGERS.map((t) => (
            <Pressable
              key={t}
              onPress={() => setTriggerMode(t)}
              style={[styles.chip, triggerMode === t && styles.chipOn]}
            >
              <Text style={[styles.chipText, triggerMode === t && styles.chipTextOn]}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <Field label="Title" value={title} onChangeText={setTitle} placeholder="Optional label" />
        {(triggerMode === "date" || triggerMode === "both") && (
          <Field label="Due date (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} />
        )}
        {(triggerMode === "mileage" || triggerMode === "both") && (
          <Field label="Due km" value={dueKm} onChangeText={setDueKm} keyboardType="number-pad" />
        )}
        <View style={styles.actions}>
          <Button label={saving ? "Saving…" : "Save reminder"} onPress={() => void onSave()} disabled={saving} />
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
