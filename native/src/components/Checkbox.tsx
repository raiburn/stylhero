import type { ComponentRef, Ref } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type CheckboxProps = {
  ref?: Ref<ComponentRef<typeof View>>;
  /** `"mixed"` shows a dash, e.g. for "select all" when only some rows are selected. */
  checked: boolean | "mixed";
  /** Called with the new value. From "mixed" a press checks the box. */
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  /** Error message. Turns the box red and is read with the checkbox. */
  error?: string;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const BOX = 22;

/** Checkbox with its label. The whole row is the touch target (at least 44pt high). */
export function Checkbox({ ref, checked, onChange, label, description, error, disabled, testID, style }: CheckboxProps) {
  const theme = useTheme();
  const on = checked !== false;
  const border = error ? theme.colors.danger : on ? theme.colors.primary : theme.colors.lineStrong;

  return (
    <Pressable
      ref={ref}
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityHint={[description, error].filter(Boolean).join(". ") || undefined}
      accessibilityState={{ checked, disabled: Boolean(disabled) }}
      aria-invalid={error ? true : undefined}
      disabled={disabled}
      onPress={() => onChange(checked !== true)}
      style={[{ flexDirection: "row", alignItems: "flex-start", gap: theme.spacing[3], minHeight: 44, paddingVertical: 11, opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View
        testID={testID ? `${testID}-box` : undefined}
        style={{
          width: BOX,
          height: BOX,
          marginTop: 1,
          borderRadius: 4,
          borderWidth: 2,
          borderColor: border,
          backgroundColor: on ? (error ? theme.colors.danger : theme.colors.primary) : theme.colors.surfaceRaised,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {checked === "mixed" ? (
          <View style={{ width: 10, height: 2, borderRadius: 1, backgroundColor: theme.colors.onPrimary }} />
        ) : checked ? (
          // a check mark drawn with two borders, so no icon library is needed
          <View
            style={{
              width: 6,
              height: 11,
              marginTop: -2,
              borderBottomWidth: 2,
              borderRightWidth: 2,
              borderColor: theme.colors.onPrimary,
              transform: [{ rotate: "45deg" }],
            }}
          />
        ) : null}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text>{label}</Text>
        {description ? <Text variant="small">{description}</Text> : null}
        {error ? (
          <Text variant="small" tone="danger">
            {error}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
