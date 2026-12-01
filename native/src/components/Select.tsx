import { useEffect, useRef, useState, type ComponentRef, type ReactElement } from "react";
import { AccessibilityInfo, Pressable, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { BottomSheet } from "./BottomSheet";
import { Text } from "./Text";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type SelectProps<T extends string> = {
  /** Visible label, also read by screen readers. */
  label: string;
  options: SelectOption<T>[];
  value?: T;
  onChange: (value: T) => void;
  /** Shown while nothing is chosen. Default "Choose…". */
  placeholder?: string;
  hint?: string;
  /** Error message. Turns the border red and is read with the field. */
  error?: string;
  disabled?: boolean;
  /** Title of the sheet of options. Default `label`. */
  sheetTitle?: string;
  /** Extra space under the options, e.g. the bottom safe-area inset. */
  bottomInset?: number;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const DOT = 22;

/**
 * Pick one option from a list too long for radios or a segmented control.
 * The field opens a bottom sheet of options; choosing one closes it and puts
 * screen reader focus back on the field, which reads the new value.
 */
export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
  placeholder = "Choose…",
  hint,
  error,
  disabled,
  sheetTitle,
  bottomInset,
  testID,
  style,
}: SelectProps<T>): ReactElement {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const field = useRef<ComponentRef<typeof View>>(null);
  const wasOpen = useRef(false);
  const selected = options.find((o) => o.value === value);
  const message = error ?? hint;

  // RN doesn't move focus back out of a closed modal; send it to the field
  useEffect(() => {
    if (wasOpen.current && !open && field.current) {
      const node = field.current;
      const t = setTimeout(() => AccessibilityInfo.sendAccessibilityEvent?.(node, "focus"), 350);
      wasOpen.current = open;
      return () => clearTimeout(t);
    }
    wasOpen.current = open;
  }, [open]);

  const borderColor = error ? theme.colors.danger : open ? theme.colors.primary : theme.colors.lineStrong;

  return (
    <View style={[{ gap: theme.spacing[2] }, style]}>
      <Text style={[theme.text("small", "600"), { color: theme.colors.ink }]} importantForAccessibility="no" accessibilityElementsHidden>
        {label}
      </Text>
      <Pressable
        ref={field}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected?.label ?? "Not chosen" }}
        accessibilityHint={message}
        accessibilityState={{ disabled: Boolean(disabled), expanded: open }}
        aria-haspopup="listbox"
        aria-invalid={error ? true : undefined}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          minHeight: 44,
          paddingHorizontal: theme.spacing[3],
          paddingVertical: theme.spacing[2],
          gap: theme.spacing[2],
          backgroundColor: pressed ? theme.colors.surfaceSunken : theme.colors.surfaceRaised,
          borderWidth: open || error ? 2 : 1,
          margin: open || error ? 0 : 1,
          borderColor,
          borderRadius: theme.radius.md,
          opacity: disabled ? 0.6 : 1,
        })}
      >
        <Text style={{ flex: 1, color: selected ? theme.colors.ink : theme.colors.inkMuted }} maxFontSizeMultiplier={2}>
          {selected?.label ?? placeholder}
        </Text>
        <Chevron color={theme.colors.inkMuted} />
      </Pressable>
      {message ? (
        <Text variant="small" tone={error ? "danger" : "muted"} accessibilityLiveRegion={error ? "polite" : "none"} importantForAccessibility={error ? "yes" : "no"}>
          {message}
        </Text>
      ) : null}

      <BottomSheet visible={open} onClose={() => setOpen(false)} title={sheetTitle ?? label} bottomInset={bottomInset} testID={testID ? `${testID}-sheet` : undefined}>
        <ScrollView accessibilityRole="radiogroup" accessibilityLabel={sheetTitle ?? label}>
          {options.map((o, i) => {
            const on = o.value === value;
            const off = Boolean(o.disabled);
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityLabel={o.label}
                accessibilityHint={o.description}
                accessibilityState={{ checked: on, disabled: off }}
                aria-setsize={options.length}
                aria-posinset={i + 1}
                disabled={off}
                onPress={() => {
                  if (!on) onChange(o.value);
                  setOpen(false);
                }}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "flex-start",
                  gap: theme.spacing[3],
                  minHeight: 44,
                  paddingVertical: 11,
                  paddingHorizontal: theme.spacing[3],
                  marginHorizontal: -theme.spacing[3],
                  borderRadius: theme.radius.md,
                  backgroundColor: on ? theme.colors.primarySoft : pressed ? theme.colors.surfaceSunken : "transparent",
                  opacity: off ? 0.5 : 1,
                })}
              >
                <View
                  style={{
                    width: DOT,
                    height: DOT,
                    marginTop: 1,
                    borderRadius: DOT / 2,
                    borderWidth: 2,
                    borderColor: on ? theme.colors.primary : theme.colors.lineStrong,
                    backgroundColor: theme.colors.surfaceRaised,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.primary }} /> : null}
                </View>
                <View style={{ flexShrink: 1, gap: 2 }}>
                  <Text variant={on ? "strong" : "body"}>{o.label}</Text>
                  {o.description ? <Text variant="small">{o.description}</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </BottomSheet>
    </View>
  );
}

/** A down chevron drawn with two borders, so no icon library is needed. */
function Chevron({ color }: { color: string }) {
  return (
    <View
      importantForAccessibility="no"
      accessibilityElementsHidden
      style={{ width: 8, height: 8, marginTop: -4, borderEndWidth: 2, borderBottomWidth: 2, borderColor: color, transform: [{ rotate: "45deg" }] }}
    />
  );
}
