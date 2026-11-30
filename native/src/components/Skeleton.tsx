import { useEffect, useRef } from "react";
import { Animated, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import { useReducedMotion } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import type { RadiusToken } from "../theme/tokens";

export type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  /** Radius token or a number. Ignored when `circle` is set. */
  radius?: RadiusToken | number;
  /** A circle `height` wide, e.g. an avatar placeholder. */
  circle?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Placeholder shape shown while content loads. Hidden from screen readers:
 * put a Spinner or an accessibilityLabel="Loading" on the area around the
 * skeletons so the loading state is still announced. Stops pulsing under
 * Reduce Motion.
 */
export function Skeleton({ width = "100%", height = 16, radius = "sm", circle, testID, style }: SkeletonProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.5, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
      pulse.setValue(1);
    };
  }, [reduced, pulse]);

  return (
    <Animated.View
      testID={testID}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[
        {
          width: circle ? height : width,
          height,
          borderRadius: circle ? theme.radius.full : typeof radius === "number" ? radius : theme.radius[radius],
          backgroundColor: theme.colors.surfaceSunken,
          opacity: reduced ? 1 : pulse,
        },
        style,
      ]}
    />
  );
}
