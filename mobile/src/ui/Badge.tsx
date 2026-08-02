import { StyleSheet, Text, View } from "react-native";
import { colors, radii } from "../theme";

type BadgeProps = {
  label: string;
  tone?: "accent" | "warning" | "success" | "muted";
};

export function Badge({ label, tone = "accent" }: BadgeProps) {
  return (
    <View style={[styles.base, styles[tone]]}>
      <Text style={[styles.text, styles[`${tone}Text` as const]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  accent: { backgroundColor: colors.accentSoft },
  warning: { backgroundColor: "rgba(251,191,36,0.15)" },
  success: { backgroundColor: "rgba(52,211,153,0.15)" },
  muted: { backgroundColor: "rgba(147,160,180,0.15)" },
  text: { fontSize: 11, fontWeight: "700" },
  accentText: { color: colors.accent },
  warningText: { color: colors.warning },
  successText: { color: colors.success },
  mutedText: { color: colors.muted },
});
