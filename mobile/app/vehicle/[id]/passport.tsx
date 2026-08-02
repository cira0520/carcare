import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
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
import { colors, spacing } from "../../../src/theme";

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
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Text style={styles.title}>QR vehicle passport</Text>
      <Text style={styles.sub}>
        Share a verified history link or QR when selling, insuring, or visiting
        a shop.
      </Text>

      {!state?.enabled || !state.qrDataUrl ? (
        <Pressable
          style={[styles.btn, busy && { opacity: 0.6 }]}
          onPress={onEnable}
          disabled={busy}
        >
          <Text style={styles.btnText}>
            {busy ? "Enabling…" : "Enable passport"}
          </Text>
        </Pressable>
      ) : (
        <>
          <Image
            source={{ uri: state.qrDataUrl }}
            style={styles.qr}
            resizeMode="contain"
          />
          {state.publicUrl ? (
            <Pressable
              style={styles.btnAlt}
              onPress={() =>
                void Share.share({
                  message: state.publicUrl || "",
                  url: state.publicUrl || undefined,
                })
              }
            >
              <Text style={styles.btnText}>Share link</Text>
            </Pressable>
          ) : null}
          <Text style={styles.url} selectable>
            {state.publicUrl}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: "700" },
  sub: { color: colors.muted, marginTop: 8, marginBottom: spacing.lg },
  qr: {
    width: 240,
    height: 240,
    alignSelf: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  btnAlt: {
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    alignItems: "center",
  },
  btnText: { color: colors.text, fontWeight: "700" },
  url: { color: colors.muted, marginTop: 12, fontSize: 12 },
});
