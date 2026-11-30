import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type RadioOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type RadioGroupProps<T extends string> = {
  /** Visible group label, also read by screen readers. */
  label: string;
  options: RadioOption<T>[];
  value?: T;
  onChange: (value: T) => void;
  /** Error message, read with each option. */
  error?: string;
  disabled?: boolean;
  /** Lay the options out in a row (they wrap when space runs out). */
  horizontal?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const DOT = 22;

/** Pick one of a few options. Each option is a full-width row at least 44pt high. */
export function RadioGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  disabled,
  horizontal,
  testID,
  style,
}: RadioGroupProps<T>) {
  const theme = useTheme();
  return (
    <View testID={testID} accessibilityRole="radiogroup" accessibilityLabel={label} style={[{ gap: theme.spacing[1] }, style]}>
      <Text style={[theme.text("small", "600"), { color: theme.colors.ink }]} importantForAccessibility="no" accessibilityElementsHidden>
        {label}
      </Text>
      <View style={horizontal ? { flexDirection: "row", flexWrap: "wrap", columnGap: theme.spacing[6] } : undefined}>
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
              style={{ flexDirection: "row", alignItems: "flex-start", gap: theme.spacing[3], minHeight: 44, paddingVertical: 11, opacity: off ? 0.5 : 1 }}
            >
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
