import { ActivityIndicator, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

export type SpinnerProps = {
  /** "small" (20pt) or "large" (36pt, default). */
  size?: "small" | "large";
  /** What is loading, read by screen readers. Default "Loading". */
  label?: string;
  /** "primary" (default), "muted", or "onPrimary" for use on a primary surface. */
  tone?: "primary" | "muted" | "onPrimary";
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/** Themed loading indicator, announced as a busy progress bar named by `label`. */
export function Spinner({ size = "large", label = "Loading", tone = "primary", testID, style }: SpinnerProps) {
  const theme = useTheme();
  const color = tone === "muted" ? theme.colors.inkMuted : tone === "onPrimary" ? theme.colors.onPrimary : theme.colors.primary;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      testID={testID}
      style={[{ alignItems: "center", justifyContent: "center" }, style]}
    >
      <ActivityIndicator size={size} color={color} importantForAccessibility="no" accessibilityElementsHidden />
    </View>
  );
}
