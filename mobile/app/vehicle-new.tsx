import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { createVehicle } from "../../src/api/vehicles";
import { Button, Field, Screen } from "../../src/ui";
import { colors, spacing, typography } from "../../src/theme";

export default function VehicleNewScreen() {
  const router = useRouter();
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [fuel, setFuel] = useState("diesel");
  const [transmission, setTransmission] = useState("automatic");
  const [currentKm, setCurrentKm] = useState("0");
  const [engine, setEngine] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSave() {
    if (!make.trim() || !model.trim()) {
      Alert.alert("Missing fields", "Make and model are required.");
      return;
    }
    setSaving(true);
    try {
      const vehicle = await createVehicle({
        make: make.trim(),
        model: model.trim(),
        year: Number(year) || new Date().getFullYear(),
        fuel: fuel.trim() || "other",
        transmission: transmission.trim() || "other",
        currentKm: Number(currentKm) || 0,
        engine: engine.trim() || "—",
      });
      router.replace(`/vehicle/${vehicle.id}`);
    } catch (e) {
      Alert.alert(
        "Could not save",
        e instanceof Error ? e.message : "Try again",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Add vehicle</Text>
        <Text style={styles.sub}>Same digital garage as the web app.</Text>
        <Field label="Make" value={make} onChangeText={setMake} placeholder="BMW" />
        <Field label="Model" value={model} onChangeText={setModel} placeholder="520d" />
        <Field label="Year" value={year} onChangeText={setYear} keyboardType="number-pad" />
        <Field label="Engine" value={engine} onChangeText={setEngine} placeholder="2.0 TDI" />
        <Field label="Fuel" value={fuel} onChangeText={setFuel} placeholder="diesel / petrol / hybrid…" />
        <Field
          label="Transmission"
          value={transmission}
          onChangeText={setTransmission}
          placeholder="manual / automatic…"
        />
        <Field
          label="Current km"
          value={currentKm}
          onChangeText={setCurrentKm}
          keyboardType="number-pad"
        />
        <View style={styles.actions}>
          <Button label={saving ? "Saving…" : "Save vehicle"} onPress={() => void onSave()} disabled={saving} />
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, paddingBottom: spacing.xl, gap: 12 },
  title: { ...typography.title },
  sub: { ...typography.meta, marginBottom: 8 },
  actions: { gap: 10, marginTop: 8 },
});
