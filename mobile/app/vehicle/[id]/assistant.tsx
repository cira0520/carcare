import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  askAdvisor,
  getAdvisor,
  type AdvisorPanel,
} from "../../../src/api/vehicles";
import { useAuth } from "../../../src/auth/AuthContext";
import { colors, spacing } from "../../../src/theme";

export default function VehicleAssistantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [panel, setPanel] = useState<AdvisorPanel | null>(null);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setPanel(await getAdvisor(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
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

  async function onAsk() {
    if (!id || !question.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const result = await askAdvisor(
        id,
        question.trim(),
        user?.locale || "en",
      );
      setPanel({ messages: result.messages, quota: result.quota });
      setQuestion("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ask failed");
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
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      {panel?.quota ? (
        <Text style={styles.quota}>
          AI: {panel.quota.used}/{panel.quota.limit} ({panel.quota.plan})
        </Text>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={panel?.messages || []}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 12 }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Ask about maintenance, noises, or DTC codes for this vehicle.
          </Text>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === "user" ? styles.user : styles.assistant,
            ]}
          >
            <Text style={styles.bubbleText}>{item.content}</Text>
          </View>
        )}
      />

      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={question}
          onChangeText={setQuestion}
          placeholder="Ask the assistant…"
          placeholderTextColor={colors.muted}
          multiline
        />
        <Pressable
          style={[styles.btn, busy && { opacity: 0.6 }]}
          onPress={onAsk}
          disabled={busy}
        >
          <Text style={styles.btnText}>{busy ? "…" : "Ask"}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  quota: {
    color: colors.muted,
    fontSize: 12,
    paddingHorizontal: spacing.md,
    paddingTop: 8,
  },
  bubble: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    maxWidth: "90%",
  },
  user: {
    alignSelf: "flex-end",
    backgroundColor: colors.accent,
  },
  assistant: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleText: { color: colors.text },
  empty: { color: colors.muted },
  composer: {
    flexDirection: "row",
    gap: 8,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    color: colors.text,
    maxHeight: 100,
  },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontWeight: "700" },
  error: { color: colors.danger, paddingHorizontal: spacing.md },
});
