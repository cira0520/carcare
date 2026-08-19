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
import { Ionicons } from "@expo/vector-icons";
import { formatApiError } from "../../src/api/errors";
import {
  listVehicles,
  scanReceipt,
  type Vehicle,
} from "../../src/api/vehicles";
import { useAuth } from "../../src/auth/AuthContext";
import { Badge, Button, Card, Screen } from "../../src/ui";
import { colors, radii, spacing, typography } from "../../src/theme";

export default function ScanScreen() {
  const router = useRouter();
  const { isDemo } = useAuth();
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
          Alert.alert("Error", formatApiError(e));
        }
      })();
    }, []),
  );

  async function pickAndScan(fromCamera: boolean) {
    if (!vehicleId) {
      Alert.alert("Select a vehicle", "Add a vehicle first.");
      return;
    }

    if (isDemo && !fromCamera) {
      // Demo can skip picker and jump to draft
      setBusy(true);
      try {
        const draft = await scanReceipt("demo://receipt");
        router.push({
          pathname: "/vehicle/[id]/service-new",
          params: {
            id: vehicleId,
            type: draft.draft.type,
            servedAt: draft.draft.servedAt,
            notes: draft.draft.notes,
            odometerKm: String(draft.draft.odometerKm || 0),
            workshop: draft.draft.workshop || "",
            costTotal:
              draft.draft.costTotal != null ? String(draft.draft.costTotal) : "",
            fromScan: "1",
          },
        });
      } finally {
        setBusy(false);
      }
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
          workshop: draft.draft.workshop || "",
          costTotal:
            draft.draft.costTotal != null ? String(draft.draft.costTotal) : "",
          fromScan: "1",
        },
      });
    } catch (e) {
      Alert.alert("Scan failed", formatApiError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll>
      <Text style={styles.label}>Receipts</Text>
      <Text style={styles.title}>Scan a receipt</Text>
      <Text style={styles.sub}>
        Capture or pick a photo. Fields are prefilled for review before saving
        a service.
      </Text>

      {isDemo ? <Badge label="Demo OCR available" /> : null}

      <Text style={[styles.section, { marginTop: spacing.lg }]}>Vehicle</Text>
      {vehicles.map((v) => {
        const on = vehicleId === v.id;
        return (
          <Pressable
            key={v.id}
            style={[styles.chip, on && styles.chipOn]}
            onPress={() => setVehicleId(v.id)}
          >
            <Ionicons
              name={on ? "checkmark-circle" : "ellipse-outline"}
              size={18}
              color={on ? colors.accent : colors.muted}
            />
            <Text style={styles.chipText}>
              {v.make} {v.model}
            </Text>
          </Pressable>
        );
      })}

      {busy ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} />
      ) : (
        <View style={styles.actions}>
          <Button label="Camera" onPress={() => pickAndScan(true)} />
          <Button
            label={isDemo ? "Use demo draft" : "Photo library"}
            variant="ghost"
            onPress={() => pickAndScan(false)}
          />
        </View>
      )}

      <Card style={{ marginTop: spacing.lg }}>
        <Text style={styles.cardTitle}>Tip</Text>
        <Text style={styles.meta}>
          After OCR, you can edit type, mileage, workshop, and cost before the
          entry lands in the digital service book.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { ...typography.label },
  title: { ...typography.title, marginTop: 6 },
  sub: { ...typography.meta, marginTop: 8, lineHeight: 20 },
  section: { ...typography.section, marginBottom: 10 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: 14,
    marginBottom: 8,
    backgroundColor: colors.surface,
  },
  chipOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipText: { color: colors.text, fontWeight: "600" },
  actions: { marginTop: spacing.lg, gap: 12 },
  cardTitle: { ...typography.section, marginBottom: 6 },
  meta: { ...typography.meta, lineHeight: 20 },
});
