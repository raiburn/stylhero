import { useEffect, useRef, useState, type ComponentRef, type ReactElement, type ReactNode, type Ref } from "react";
import {
  AccessibilityInfo,
  Platform,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type TextFieldProps = Omit<TextInputProps, "style" | "editable"> & {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  /** Visible label, also read by screen readers. */
  label: string;
  /** Help text under the field. Replaced by `error` when there is one. */
  hint?: string;
  /** Error message. Turns the border red and is announced when it appears. */
  error?: string;
  /**
   * Announce a new `error` to screen readers (iOS announcement, Android live
   * region). Default true. Set it to false when the screen already moves focus
   * to the first invalid field or shows its own error summary, so the error
   * isn't read twice. The error is still in the field's hint either way.
   */
  announceError?: boolean;
  disabled?: boolean;
  /** Icon or text before / after the input, e.g. a search icon or "$". */
  leading?: ReactNode;
  trailing?: ReactNode;
  /**
   * Short text at the end of the hint row, e.g. a "12/200" character count.
   * Shown only; not read by screen readers (put limits in `hint` instead).
   */
  counter?: string;
  style?: StyleProp<ViewStyle>;
  /** Style for the input itself, e.g. a taller `minHeight` for several lines. */
  inputStyle?: StyleProp<TextStyle>;
};

/**
 * Text input with a visible label, a hint or error under it, and optional
 * leading / trailing content (an icon or a unit). Errors are announced to
 * screen readers when they appear.
 */
export function TextField({
  ref,
  label,
  hint,
  error,
  announceError = true,
  disabled,
  leading,
  trailing,
  counter,
  style,
  inputStyle,
  onFocus,
  onBlur,
  accessibilityHint,
  ...props
}: TextFieldProps): ReactElement {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const message = error ?? hint;

  // iOS has no live regions, so announce a new error explicitly.
  const lastError = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (announceError && error && error !== lastError.current && Platform.OS === "ios") {
      AccessibilityInfo.announceForAccessibility(`${label}: ${error}`);
    }
    lastError.current = error;
  }, [announceError, error, label]);

  const borderColor = error ? theme.colors.danger : focused ? theme.colors.primary : theme.colors.lineStrong;

  return (
    <View style={[{ gap: theme.spacing[2] }, style]}>
      <Text style={[theme.text("small", "600"), { color: theme.colors.ink }]} importantForAccessibility="no" accessibilityElementsHidden>
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          minHeight: 44,
          paddingHorizontal: theme.spacing[3],
          gap: theme.spacing[2],
          backgroundColor: theme.colors.surfaceRaised,
          borderWidth: focused || error ? 2 : 1,
          // keep the text from shifting when the border thickens
          margin: focused || error ? 0 : 1,
          borderColor,
          borderRadius: theme.radius.md,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        {leading}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={accessibilityHint ?? message}
          accessibilityState={{ disabled: Boolean(disabled) }}
          aria-invalid={error ? true : undefined}
          editable={!disabled}
          placeholderTextColor={theme.colors.inkMuted}
          selectionColor={theme.colors.primary}
          maxFontSizeMultiplier={2}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[theme.text("body"), { flex: 1, color: theme.colors.ink, paddingVertical: theme.spacing[2] }, inputStyle]}
          {...props}
        />
        {trailing}
      </View>
      {message || counter ? (
        <View style={{ flexDirection: "row", gap: theme.spacing[3] }}>
          <Text
            variant="small"
            tone={error ? "danger" : "muted"}
            accessibilityLiveRegion={error && announceError ? "polite" : "none"}
            importantForAccessibility={error ? "yes" : "no"}
            style={{ flex: 1 }}
          >
            {message}
          </Text>
          {counter ? (
            <Text variant="small" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
              {counter}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
