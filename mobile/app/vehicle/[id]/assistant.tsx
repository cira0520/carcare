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
import { formatApiError } from "../../../src/api/errors";
import { useAuth } from "../../../src/auth/AuthContext";
import { Button } from "../../../src/ui";
import { colors, radii, spacing, typography } from "../../../src/theme";

const SUGGESTIONS = [
  "What should I service next?",
  "Is this repair urgent?",
  "Explain my latest diagnostic codes",
  "How healthy is my vehicle?",
  "What maintenance is coming up?",
];

export default function VehicleAssistantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, isDemo } = useAuth();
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
      setError(formatApiError(e));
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

  async function onAsk(preset?: string) {
    const q = (preset ?? question).trim();
    if (!id || !q) return;
    setBusy(true);
    setError(null);
    try {
      const result = await askAdvisor(id, q, user?.locale || "en");
      setPanel({ messages: result.messages, quota: result.quota });
      setQuestion("");
    } catch (e) {
      setError(formatApiError(e));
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
          {isDemo ? " · demo" : ""}
        </Text>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.suggestions}>
        {SUGGESTIONS.map((s) => (
          <Pressable
            key={s}
            style={styles.chip}
            onPress={() => void onAsk(s)}
            disabled={busy}
          >
            <Text style={styles.chipText}>{s}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={panel?.messages || []}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 12 }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Pick a suggestion above or ask about maintenance, noises, or DTC codes
            for this vehicle.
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
          placeholder="Ask about this vehicle…"
          placeholderTextColor={colors.muted}
          multiline
        />
        <Button
          label={busy ? "…" : "Ask"}
          onPress={() => void onAsk()}
          disabled={busy}
          style={styles.askBtn}
        />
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
    ...typography.meta,
    fontSize: 12,
    paddingHorizontal: spacing.md,
    paddingTop: 8,
  },
  suggestions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingTop: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  chipText: { color: colors.text, fontSize: 12, fontWeight: "600" },
  bubble: {
    borderRadius: radii.md,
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
    borderColor: "rgba(255,255,255,0.1)",
  },
  bubbleText: { color: colors.text, lineHeight: 20 },
  empty: { color: colors.muted, paddingHorizontal: spacing.md },
  composer: {
    flexDirection: "row",
    gap: 8,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    backgroundColor: colors.surface,
    alignItems: "flex-end",
  },
  input: {
    flex: 1,
    color: colors.text,
    maxHeight: 100,
    paddingVertical: 10,
  },
  askBtn: { minWidth: 72 },
  error: { color: colors.danger, paddingHorizontal: spacing.md },
});
