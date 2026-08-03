import { useCallback, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { createReminder } from "../src/api/reminders";
import { listVehicles, type Vehicle } from "../src/api/vehicles";
import { Button, Field, Screen } from "../src/ui";
import { spacing, typography } from "../src/theme";

export default function ReminderNewScreen() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState("");
  const [type, setType] = useState("oil_change");
  const [title, setTitle] = useState("");
  const [triggerMode, setTriggerMode] = useState<"date" | "mileage" | "both">(
    "mileage",
  );
  const [dueDate, setDueDate] = useState("");
  const [dueKm, setDueKm] = useState("");
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void listVehicles().then((rows) => {
        const list = Array.isArray(rows) ? rows : [];
        setVehicles(list);
        if (list[0] && !vehicleId) setVehicleId(list[0].id);
      });
    }, [vehicleId]),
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
        type: ["oil_change", "registration", "tires", "service"].includes(type.trim())
          ? type.trim()
          : "service",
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
        <Field label="Vehicle id" value={vehicleId} onChangeText={setVehicleId} />
        {vehicles[0] ? (
          <Text style={styles.hint}>
            {vehicles.map((v) => `${v.make} ${v.model}`).join(" · ")}
          </Text>
        ) : null}
        <Field label="Type" value={type} onChangeText={setType} placeholder="oil_change / service / tires / registration" />
        <Field label="Title" value={title} onChangeText={setTitle} placeholder="Optional label" />
        <Field
          label="Trigger (date / mileage / both)"
          value={triggerMode}
          onChangeText={(v) => {
            const mode = v.trim().toLowerCase();
            if (mode === "date" || mode === "mileage" || mode === "both") {
              setTriggerMode(mode);
            }
          }}
        />
        <Field label="Due date (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} />
        <Field label="Due km" value={dueKm} onChangeText={setDueKm} keyboardType="number-pad" />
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
  title: { ...typography.title, marginBottom: 8 },
  hint: { ...typography.meta, marginBottom: 8 },
  actions: { gap: 10, marginTop: 12 },
});
