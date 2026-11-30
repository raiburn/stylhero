import type { ReactNode } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type ChipProps = {
  children: string;
  /** Makes it a filter chip that toggles: pass the current state and an `onPress`. */
  selected?: boolean;
  /**
   * How a selectable chip is announced. Default: a button that is "selected".
   * "checkbox" for chips where several can be picked ("Fortnite, checkbox, checked"),
   * "radio" for chips where only one can (budget presets).
   */
  selectionRole?: "checkbox" | "radio";
  onPress?: () => void;
  /** Shows a remove button, e.g. for an applied filter or a tag. */
  onRemove?: () => void;
  /** Spoken name of the remove button. Default "Remove <label>". */
  removeLabel?: string;
  icon?: ReactNode;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 32;
const SLOP = 6; // 32 + 2 × 6 = 44pt touch target

/** Compact filter, choice or tag. Selected chips are announced as selected. */
export function Chip({ children, selected, selectionRole, onPress, onRemove, removeLabel, icon, disabled, testID, style }: ChipProps) {
  const theme = useTheme();
  const on = Boolean(selected);
  const fg = on ? theme.colors.primary : theme.colors.ink;

  const body = (pressed: boolean): StyleProp<ViewStyle> => [
    {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: theme.spacing[1],
      minHeight: HEIGHT,
      paddingStart: theme.spacing[3],
      paddingEnd: onRemove ? theme.spacing[1] : theme.spacing[3],
      borderRadius: theme.radius.full,
      borderWidth: 1,
      borderColor: on ? theme.colors.primary : theme.colors.lineStrong,
      backgroundColor: pressed ? theme.colors.surfaceSunken : on ? theme.colors.primarySoft : theme.colors.surfaceRaised,
      opacity: disabled ? 0.5 : 1,
    },
    style,
  ];

  const label = (
    <>
      {on ? (
        <Text style={[theme.text("small", "700"), { color: fg }]} importantForAccessibility="no" accessibilityElementsHidden>
          {"✓"}
        </Text>
      ) : (
        icon
      )}
      <Text style={[theme.text("small", "600"), { color: fg }]} maxFontSizeMultiplier={1.5}>
        {children}
      </Text>
    </>
  );

  const remove = onRemove ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={removeLabel ?? `Remove ${children}`}
      disabled={disabled}
      onPress={onRemove}
      hitSlop={SLOP}
      style={({ pressed }) => ({
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: pressed ? theme.colors.line : "transparent",
      })}
    >
      <Text style={[theme.text("small"), { color: theme.colors.inkMuted }]} importantForAccessibility="no" accessibilityElementsHidden>
        {"✕"}
      </Text>
    </Pressable>
  ) : null;

  if (onPress) {
    // With a remove button the chip is two controls side by side, so they can't nest.
    const press = (
      <Pressable
        testID={onRemove ? undefined : testID}
        accessibilityRole={selectionRole ?? "button"}
        accessibilityLabel={children}
        accessibilityState={
          selectionRole
            ? { checked: on, disabled: Boolean(disabled) }
            : { selected: selected === undefined ? undefined : on, disabled: Boolean(disabled) }
        }
        disabled={disabled}
        onPress={onPress}
        hitSlop={SLOP}
        style={({ pressed }) => (onRemove ? { flexDirection: "row", alignItems: "center", gap: theme.spacing[1] } : body(pressed && !disabled))}
      >
        {label}
      </Pressable>
    );
    return onRemove ? (
      <View testID={testID} style={body(false)}>
        {press}
        {remove}
      </View>
    ) : (
      press
    );
  }

  return (
    <View testID={testID} style={body(false)}>
      <View accessible accessibilityLabel={children} style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing[1] }}>
        {label}
      </View>
      {remove}
    </View>
  );
}
