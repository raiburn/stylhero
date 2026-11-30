import { Pressable, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type RadioOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type RadioGroupProps<T extends string> = {
  /** Group label, read by screen readers. Shown above the options unless `hideLabel` is set. */
  label: string;
  /** Hide the visible label when a heading right above already names the group. */
  hideLabel?: boolean;
  options: RadioOption<T>[];
  value?: T;
  onChange: (value: T) => void;
  /**
   * "list" (default): a radio circle and text per row.
   * "card": tiles side by side, for two to four short options with descriptions
   * (e.g. 1080p / 1440p / 4K). They stack when the user's text size is large.
   */
  variant?: "list" | "card";
  /** Error message, read with each option. */
  error?: string;
  disabled?: boolean;
  /** List variant: lay the options out in a row (they wrap when space runs out). */
  horizontal?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const DOT = 22;
/** Above this font scale, card tiles stack: three side by side at 2x would break words mid-word. */
export const CARD_STACK_FONT_SCALE = 1.3;

/** Pick one of a few options. Every option is at least 44pt high and says its position ("2 of 3"). */
export function RadioGroup<T extends string>({
  label,
  hideLabel,
  options,
  value,
  onChange,
  variant = "list",
  error,
  disabled,
  horizontal,
  testID,
  style,
}: RadioGroupProps<T>) {
  const theme = useTheme();
  const stacked = useWindowDimensions().fontScale > CARD_STACK_FONT_SCALE;
  const card = variant === "card";

  return (
    <View testID={testID} accessibilityRole="radiogroup" accessibilityLabel={label} style={[{ gap: theme.spacing[1] }, style]}>
      {hideLabel ? null : (
        <Text style={[theme.text("small", "600"), { color: theme.colors.ink }]} importantForAccessibility="no" accessibilityElementsHidden>
          {label}
        </Text>
      )}
      <View
        style={
          card
            ? { flexDirection: stacked ? "column" : "row", gap: theme.spacing[2] }
            : horizontal
              ? { flexDirection: "row", flexWrap: "wrap", columnGap: theme.spacing[6] }
              : undefined
        }
      >
        {options.map((o, i) => {
          const selected = o.value === value;
          const off = Boolean(disabled || o.disabled);
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityLabel={o.label}
              accessibilityHint={[o.description, error].filter(Boolean).join(". ") || undefined}
              accessibilityState={{ checked: selected, disabled: off }}
              // tells TalkBack/VoiceOver "2 of 3"
              aria-setsize={options.length}
              aria-posinset={i + 1}
              disabled={off}
              onPress={() => !selected && onChange(o.value)}
              style={({ pressed }) => (card ? cardStyle(theme, selected, pressed && !off, off, stacked, Boolean(error)) : listStyle(theme, off))}
            >
              {card ? (
                <>
                  <Text variant="strong" style={{ color: selected ? theme.colors.primary : theme.colors.ink }}>
                    {o.label}
                  </Text>
                  {o.description ? <Text variant="small">{o.description}</Text> : null}
                </>
              ) : (
                <>
                  <View
                    style={{
                      width: DOT,
                      height: DOT,
                      marginTop: 1,
                      borderRadius: DOT / 2,
                      borderWidth: 2,
                      borderColor: error ? theme.colors.danger : selected ? theme.colors.primary : theme.colors.lineStrong,
                      backgroundColor: theme.colors.surfaceRaised,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {selected ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: error ? theme.colors.danger : theme.colors.primary }} /> : null}
                  </View>
                  <View style={{ flexShrink: 1, gap: 2 }}>
                    <Text>{o.label}</Text>
                    {o.description ? <Text variant="small">{o.description}</Text> : null}
                  </View>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text variant="small" tone="danger" importantForAccessibility="no" accessibilityElementsHidden>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function listStyle(theme: Theme, off: boolean): ViewStyle {
  return { flexDirection: "row", alignItems: "flex-start", gap: theme.spacing[3], minHeight: 44, paddingVertical: 11, opacity: off ? 0.5 : 1 };
}

function cardStyle(theme: Theme, selected: boolean, pressed: boolean, off: boolean, stacked: boolean, error: boolean): ViewStyle {
  return {
    flex: stacked ? undefined : 1,
    minHeight: 44,
    justifyContent: "center",
    padding: theme.spacing[3],
    gap: theme.spacing[1],
    borderRadius: theme.radius.md,
    borderWidth: selected ? 2 : 1,
    // keep the content from shifting when the border thickens
    margin: selected ? 0 : 1,
    // lineStrong keeps unselected tiles at 3:1 against the page (WCAG 1.4.11)
    borderColor: error ? theme.colors.danger : selected ? theme.colors.primary : theme.colors.lineStrong,
    backgroundColor: selected ? theme.colors.primarySoft : pressed ? theme.colors.surfaceSunken : theme.colors.surfaceRaised,
    opacity: off ? 0.5 : 1,
  };
}
