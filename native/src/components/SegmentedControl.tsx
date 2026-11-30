import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type Segment<T extends string> = { value: T; label: string; disabled?: boolean };

export type SegmentedControlProps<T extends string> = {
  /** Two to five short options. Plain strings use the same text as value and label. */
  options: (Segment<T> | T)[];
  value: T;
  onChange: (value: T) => void;
  /** Names the control for screen readers, e.g. "Time range". */
  accessibilityLabel?: string;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Switches between views of the same content (the mobile form of Tabs).
 * Announced as tabs with the selected one marked, at least 44pt high.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  disabled,
  testID,
  style,
}: SegmentedControlProps<T>) {
  const theme = useTheme();
  const segments = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o)) as Segment<T>[];

  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        {
          flexDirection: "row",
          padding: 3,
          gap: 3,
          minHeight: 44,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surfaceSunken,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {segments.map((s, i) => {
        const selected = s.value === value;
        const off = Boolean(disabled || s.disabled);
        return (
          <Pressable
            key={s.value}
            accessibilityRole="tab"
            accessibilityLabel={s.label}
            accessibilityState={{ selected, disabled: off }}
            aria-setsize={segments.length}
            aria-posinset={i + 1}
            disabled={off}
            onPress={() => !selected && onChange(s.value)}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: theme.spacing[1],
              paddingHorizontal: theme.spacing[2],
              borderRadius: theme.radius.sm,
              backgroundColor: selected ? theme.colors.surfaceRaised : pressed ? theme.colors.line : "transparent",
              boxShadow: selected ? theme.shadows.card : undefined,
              opacity: s.disabled && !disabled ? 0.5 : 1,
            })}
          >
            <Text
              style={[theme.text("small", selected ? "700" : "600"), { color: selected ? theme.colors.ink : theme.colors.inkMuted, textAlign: "center" }]}
              maxFontSizeMultiplier={1.5}
            >
              {s.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
