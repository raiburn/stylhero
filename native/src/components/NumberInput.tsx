import { useEffect, useState, type ComponentRef, type ReactElement, type Ref } from "react";
import { AccessibilityInfo, TextInput, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { IconButton } from "./IconButton";
import { Text } from "./Text";
import { TextField } from "./TextField";

export type NumberInputProps = {
  /** The text input, e.g. to focus the field when a form finds it invalid. */
  ref?: Ref<ComponentRef<typeof TextInput>>;
  label: string;
  /** The number, or null while the field is empty. */
  value: number | null;
  /** Called with each valid number typed (not yet clamped), null when cleared, and the clamped value on blur or a step. */
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  /** How much − and + change the value. Default 1. */
  step?: number;
  /**
   * Decimals kept when the value is rounded (on blur and each step). Default:
   * the step's decimals (step 0.5 → 1). Set it higher to allow finer typed
   * values than the buttons move by, e.g. `step={1} precision={1}` keeps 2.5%.
   * Trailing zeros past the step's decimals aren't shown ("5", not "5.0").
   */
  precision?: number;
  hint?: string;
  error?: string;
  /** Announce a new `error` (see `TextField`). Set it to false when the form focuses the field instead. Default true. */
  announceError?: boolean;
  disabled?: boolean;
  /** Short unit text inside the field, e.g. "$" before or "%" after. */
  prefix?: string;
  suffix?: string;
  /** Spoken names of the step buttons. Default "Decrease {label}" / "Increase {label}". */
  decreaseLabel?: string;
  increaseLabel?: string;
  placeholder?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const decimalsOf = (n: number) => (String(n).split(".")[1] ?? "").length;

/** Parses what the user typed; accepts "," as the decimal mark. Undefined when it isn't a number (yet). */
export function parseNumber(text: string): number | null | undefined {
  const t = text.trim().replace(",", ".");
  if (t === "") return null;
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return undefined;
  return Number(t);
}

/** Keeps `n` within min/max and rounds it to `precision` decimals (default: the step's). */
export function clampNumber(
  n: number,
  { min, max, step = 1, precision = decimalsOf(step) }: { min?: number; max?: number; step?: number; precision?: number }
): number {
  const bounded = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  return Number(bounded.toFixed(precision));
}

/**
 * Whether `text` already states the limits, e.g. "From $500 to $10,000" for
 * 500 and 10000. Compares the numbers in it (thousands separators like "10,000" or "10 000" ignored).
 */
export function mentionsRange(text: string, min?: number, max?: number): boolean {
  const numbers = (text.replace(/(\d)[,\s](?=\d{3}\b)/g, "$1").match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  return (min === undefined || numbers.includes(min)) && (max === undefined || numbers.includes(max)) && (min !== undefined || max !== undefined);
}

/** `n` with up to `precision` decimals, padded to at least `minDecimals` (1.5 → "1.50" for cents, 5 → "5" for percent). */
export function formatNumber(n: number, precision: number, minDecimals: number): string {
  const [whole, fraction = ""] = n.toFixed(precision).split(".");
  let f = fraction;
  while (f.length > minDecimals && f.endsWith("0")) f = f.slice(0, -1);
  return f ? `${whole}.${f}` : whole;
}

/**
 * Number field with − and + buttons. Typing is free; the value is kept within
 * `min`/`max` when the field loses focus. The buttons say what they change
 * ("Increase Quantity") and the new value is announced after each step.
 */
export function NumberInput({
  ref,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  precision = decimalsOf(step),
  hint,
  error,
  announceError,
  disabled,
  prefix,
  suffix,
  decreaseLabel = `Decrease ${label}`,
  increaseLabel = `Increase ${label}`,
  placeholder,
  testID,
  style,
}: NumberInputProps): ReactElement {
  const theme = useTheme();
  const bounds = { min, max, step, precision };
  const format = (n: number | null) => (n === null ? "" : formatNumber(n, precision, Math.min(decimalsOf(step), precision)));
  const [draft, setDraft] = useState(format(value));

  // follow changes made outside the field, but don't reformat what's being typed ("1." stays "1.")
  useEffect(() => {
    setDraft((d) => (parseNumber(d) === value ? d : format(value)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const stepBy = (dir: 1 | -1) => {
    // from empty, the first press starts at min (or 0)
    const next = clampNumber(value === null ? (min ?? 0) : value + dir * step, bounds);
    setDraft(format(next));
    onChange(next);
    AccessibilityInfo.announceForAccessibility(`${prefix ?? ""}${format(next)}${suffix ? ` ${suffix}` : ""}`);
  };

  const range =
    min !== undefined && max !== undefined
      ? `From ${format(min)} to ${format(max)}`
      : min !== undefined
        ? `At least ${format(min)}`
        : max !== undefined
          ? `At most ${format(max)}`
          : undefined;
  // the range is spoken after the hint or error, unless that text already says it
  const message = error ?? hint;
  const spokenHint = [message, message && mentionsRange(message, min, max) ? undefined : range].filter(Boolean).join(". ") || undefined;
  const decimals = precision > 0;
  const keyboardType = min !== undefined && min >= 0 ? (decimals ? "decimal-pad" : "number-pad") : "numbers-and-punctuation";
  const off = Boolean(disabled);

  return (
    <TextField
      ref={ref}
      testID={testID}
      style={style}
      label={label}
      hint={hint}
      error={error}
      announceError={announceError}
      disabled={disabled}
      placeholder={placeholder}
      value={draft}
      keyboardType={keyboardType}
      inputMode={decimals ? "decimal" : "numeric"}
      accessibilityHint={spokenHint}
      onChangeText={(text) => {
        setDraft(text);
        const n = parseNumber(text);
        if (n !== undefined) onChange(n);
      }}
      onBlur={() => {
        const n = parseNumber(draft);
        // not a number ("-", "1.2.3"): put the last valid value back
        const next = n === undefined ? value : n === null ? null : clampNumber(n, bounds);
        setDraft(format(next));
        if (next !== value) onChange(next);
      }}
      leading={
        <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing[2], marginStart: -theme.spacing[2] }}>
          <IconButton
            size="sm"
            accessibilityLabel={decreaseLabel}
            disabled={off || (min !== undefined && value !== null && value <= min)}
            onPress={() => stepBy(-1)}
            testID={testID ? `${testID}-decrease` : undefined}
          >
            <Glyph>−</Glyph>
          </IconButton>
          {prefix ? <Text tone="muted">{prefix}</Text> : null}
        </View>
      }
      trailing={
        <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing[2], marginEnd: -theme.spacing[2] }}>
          {suffix ? <Text tone="muted">{suffix}</Text> : null}
          <IconButton
            size="sm"
            accessibilityLabel={increaseLabel}
            disabled={off || (max !== undefined && value !== null && value >= max)}
            onPress={() => stepBy(1)}
            testID={testID ? `${testID}-increase` : undefined}
          >
            <Glyph>+</Glyph>
          </IconButton>
        </View>
      }
    />
  );
}

function Glyph({ children }: { children: string }) {
  const theme = useTheme();
  return (
    <Text maxFontSizeMultiplier={1.5} style={[theme.text("h3"), { color: theme.colors.primary }]} importantForAccessibility="no" accessibilityElementsHidden>
      {children}
    </Text>
  );
}
