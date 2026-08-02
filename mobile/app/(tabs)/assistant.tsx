import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { listVehicles, type Vehicle } from "../../src/api/vehicles";
import { colors, spacing } from "../../src/theme";

export default function AssistantPickerScreen() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useFocusEffect(
    useCallback(() => {
      void listVehicles().then(setVehicles).catch(() => setVehicles([]));
    }, []),
  );

  return (
    <View style={styles.root}>
      <Text style={styles.title}>AI Car Assistant</Text>
      <Text style={styles.sub}>Choose a vehicle to ask about.</Text>
      <FlatList
        data={vehicles}
        keyExtractor={(v) => v.id}
        ListEmptyComponent={
          <Text style={styles.empty}>No vehicles available.</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/vehicle/${item.id}/assistant`)}
          >
            <Text style={styles.cardTitle}>
              {item.make} {item.model} ({item.year})
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  title: { color: colors.text, fontSize: 22, fontWeight: "700" },
  sub: { color: colors.muted, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: 10,
  },
  cardTitle: { color: colors.text, fontWeight: "600" },
  empty: { color: colors.muted, marginTop: 24 },
});
