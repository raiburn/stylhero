import { ActivityIndicator, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type SpinnerProps = {
  /** "small" (20pt) or "large" (36pt). Default "large", or "small" with `showLabel`. */
  size?: "small" | "large";
  /** What is loading, read by screen readers. Default "Loading". */
  label?: string;
  /**
   * Also show the label as text next to the spinner, e.g. "Loading your builds…".
   * Spinner and text are still read as one element.
   */
  showLabel?: boolean;
  /** "primary" (default), "muted", or "onPrimary" for use on a primary surface. */
  tone?: "primary" | "muted" | "onPrimary";
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/** Themed loading indicator, announced as a busy progress bar named by `label`. */
export function Spinner({ size, label = "Loading", showLabel, tone = "primary", testID, style }: SpinnerProps) {
  const theme = useTheme();
  const color = tone === "muted" ? theme.colors.inkMuted : tone === "onPrimary" ? theme.colors.onPrimary : theme.colors.primary;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      testID={testID}
      style={[
        showLabel
          ? { flexDirection: "row", alignItems: "center", gap: theme.spacing[2], minHeight: 44 }
          : { alignItems: "center", justifyContent: "center" },
        style,
      ]}
    >
      <ActivityIndicator size={size ?? (showLabel ? "small" : "large")} color={color} importantForAccessibility="no" accessibilityElementsHidden />
      {showLabel ? (
        <Text tone={tone === "onPrimary" ? undefined : "muted"} style={[{ flexShrink: 1 }, tone === "onPrimary" && { color: theme.colors.onPrimary }]}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
