import { ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
  type StyleProp,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../theme";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  padded?: boolean;
};

export function Screen({
  children,
  scroll = false,
  style,
  contentStyle,
  padded = true,
}: ScreenProps) {
  const pad = padded ? { padding: spacing.md } : null;

  return (
    <View style={[styles.root, style]}>
      <LinearGradient
        colors={["rgba(37,99,235,0.22)", "transparent", "rgba(99,102,241,0.12)"]}
        locations={[0, 0.45, 1]}
        start={{ x: 0.9, y: 0 }}
        end={{ x: 0.1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={["left", "right"]}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={[styles.scroll, pad, contentStyle]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.body, pad, contentStyle]}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  safe: { flex: 1 },
  body: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: spacing.xl },
});
