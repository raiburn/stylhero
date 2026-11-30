import { useEffect, useRef, useState } from "react";
import { Animated, Easing, View, type StyleProp, type ViewStyle } from "react-native";
import { dirSign, useReducedMotion } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import type { ColorToken } from "../theme/tokens";
import { Text } from "./Text";

export type ProgressBarProps = {
  /** Progress from 0 to 1. Leave it out while the amount of work is unknown (indeterminate). */
  value?: number;
  /** What is in progress, e.g. "Uploading photos". Shown above the bar and read by screen readers. */
  label: string;
  /** Hide the visible label (screen readers still get it). */
  hideLabel?: boolean;
  /** Show the percentage next to the label. Default true when `value` is set. */
  showValue?: boolean;
  tone?: "primary" | "success" | "danger";
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const fills: Record<NonNullable<ProgressBarProps["tone"]>, ColorToken> = {
  primary: "primary",
  success: "success",
  danger: "danger",
};

/** Linear progress. Reports its value to screen readers; the indeterminate bar respects Reduce Motion. */
export function ProgressBar({ value, label, hideLabel, showValue, tone = "primary", testID, style }: ProgressBarProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const indeterminate = value === undefined;
  const pct = indeterminate ? 0 : Math.round(Math.min(1, Math.max(0, value)) * 100);
  const [width, setWidth] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!indeterminate || reduced || !width) return;
    const loop = Animated.loop(
      Animated.timing(slide, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
    );
    loop.start();
    return () => {
      loop.stop();
      slide.setValue(0);
    };
  }, [indeterminate, reduced, width, slide]);

  const color = theme.colors[fills[tone]];
  const segment = width * 0.4;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: indeterminate || pct < 100 }}
      accessibilityValue={indeterminate ? undefined : { min: 0, max: 100, now: pct, text: `${pct}%` }}
      testID={testID}
      style={[{ gap: theme.spacing[2] }, style]}
    >
      {!hideLabel && (
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: theme.spacing[2] }}>
          <Text variant="small" tone="ink" style={{ flexShrink: 1 }}>
            {label}
          </Text>
          {(showValue ?? !indeterminate) && !indeterminate ? <Text variant="small">{`${pct}%`}</Text> : null}
        </View>
      )}
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ height: 8, borderRadius: theme.radius.full, backgroundColor: theme.colors.surfaceSunken, overflow: "hidden" }}
      >
        {indeterminate ? (
          <Animated.View
            testID={testID ? `${testID}-indeterminate` : undefined}
            style={{
              height: "100%",
              width: reduced ? "100%" : "40%",
              opacity: reduced ? 0.5 : 1,
              borderRadius: theme.radius.full,
              backgroundColor: color,
              transform: reduced
                ? []
                : [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-segment * dirSign(), width * dirSign()] }) }],
            }}
          />
        ) : (
          <View
            testID={testID ? `${testID}-fill` : undefined}
            style={{ height: "100%", width: `${pct}%`, borderRadius: theme.radius.full, backgroundColor: color }}
          />
        )}
      </View>
    </View>
  );
}
