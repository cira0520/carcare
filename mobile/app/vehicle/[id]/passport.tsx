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
import {
  enablePassport,
  getPassport,
  type PassportState,
} from "../../../src/api/vehicles";
import { Button, Card, Screen } from "../../../src/ui";
import { colors, radii, spacing, typography } from "../../../src/theme";

export default function PassportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [state, setState] = useState<PassportState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setState(await getPassport(id));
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
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={styles.label}>Share</Text>
      <Text style={styles.title}>QR vehicle passport</Text>
      <Text style={styles.sub}>
        Share a verified history link or QR when selling, insuring, or visiting
        a shop — without exposing your login.
      </Text>

      <Card>
        {!state?.enabled || !state.qrDataUrl ? (
          <Button
            label={busy ? "Enabling…" : "Enable passport"}
            onPress={onEnable}
            disabled={busy}
          />
        ) : (
          <>
            <Image
              source={{ uri: state.qrDataUrl }}
              style={styles.qr}
              resizeMode="contain"
            />
            {state.publicUrl ? (
              <>
                <Button
                  label="Open passport"
                  style={{ marginTop: spacing.md }}
                  onPress={() => void Linking.openURL(state.publicUrl!)}
                />
                <Button
                  label="Share link"
                  variant="ghost"
                  style={{ marginTop: spacing.sm }}
                  onPress={() =>
                    void Share.share({
                      message: state.publicUrl || "",
                      url: state.publicUrl || undefined,
                    })
                  }
                />
              </>
            ) : null}
            <Text style={styles.url} selectable>
              {state.publicUrl}
            </Text>
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  label: { ...typography.label },
  title: { ...typography.title, marginTop: 6 },
  sub: { ...typography.meta, marginTop: 8, marginBottom: spacing.lg, lineHeight: 20 },
  qr: {
    width: 220,
    height: 220,
    alignSelf: "center",
    backgroundColor: colors.white,
    borderRadius: radii.md,
  },
  url: { color: colors.muted, marginTop: 12, fontSize: 12 },
});
