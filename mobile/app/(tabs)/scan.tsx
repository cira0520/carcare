import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import {
  listVehicles,
  scanReceipt,
  type Vehicle,
} from "../../src/api/vehicles";
import { colors, spacing } from "../../src/theme";

export default function ScanScreen() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const list = await listVehicles();
          setVehicles(list);
          if (list[0]) setVehicleId(list[0].id);
        } catch (e) {
          Alert.alert("Error", e instanceof Error ? e.message : "Load failed");
        }
      })();
    }, []),
  );

  async function pickAndScan(fromCamera: boolean) {
    if (!vehicleId) {
      Alert.alert("Select a vehicle", "Add a vehicle first.");
      return;
    }
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Camera / photos access is required.");
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({
          quality: 0.7,
          allowsEditing: true,
        })
      : await ImagePicker.launchImageLibraryAsync({
          quality: 0.7,
          allowsEditing: true,
        });

    if (result.canceled || !result.assets[0]) return;

    setBusy(true);
    try {
      const draft = await scanReceipt(result.assets[0].uri);
      router.push({
        pathname: "/vehicle/[id]/service-new",
        params: {
          id: vehicleId,
          type: draft.draft.type,
          servedAt: draft.draft.servedAt,
          notes: draft.draft.notes,
          odometerKm: String(draft.draft.odometerKm || 0),
        },
      });
    } catch (e) {
      Alert.alert("Scan failed", e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Scan a receipt</Text>
      <Text style={styles.sub}>
        Capture or pick a photo. OCR is stubbed for now — fields are prefilled
        for review before saving a service.
      </Text>

      <Text style={styles.label}>Vehicle</Text>
      {vehicles.map((v) => (
        <Pressable
          key={v.id}
          style={[styles.chip, vehicleId === v.id && styles.chipOn]}
          onPress={() => setVehicleId(v.id)}
        >
          <Text style={styles.chipText}>
            {v.make} {v.model}
          </Text>
        </Pressable>
      ))}

      {busy ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} />
      ) : (
        <View style={styles.actions}>
          <Pressable style={styles.btn} onPress={() => pickAndScan(true)}>
            <Text style={styles.btnText}>Camera</Text>
          </Pressable>
          <Pressable
            style={[styles.btn, styles.btnAlt]}
            onPress={() => pickAndScan(false)}
          >
            <Text style={styles.btnText}>Photo library</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg },
  title: { color: colors.text, fontSize: 24, fontWeight: "700" },
  sub: { color: colors.muted, marginTop: 8, marginBottom: spacing.lg },
  label: { color: colors.muted, marginBottom: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  chipOn: { borderColor: colors.accent, backgroundColor: colors.surface },
  chipText: { color: colors.text },
  actions: { marginTop: spacing.lg, gap: 12 },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  btnAlt: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  btnText: { color: colors.text, fontWeight: "700" },
});
