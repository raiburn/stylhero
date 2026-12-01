import { useRef, useState, type ReactElement } from "react";
import { PanResponder, View, type StyleProp, type ViewStyle } from "react-native";
import { dirSign } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type SliderProps = {
  /** Visible label, also read by screen readers. */
  label: string;
  hideLabel?: boolean;
  value: number;
  /** Called while dragging and on each screen reader swipe. */
  onChange: (value: number) => void;
  /** Called once when a drag ends, e.g. to save or fetch. Also after each screen reader swipe. */
  onChangeEnd?: (value: number) => void;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Values snap to multiples of this from `min`. Default 1. */
  step?: number;
  /**
   * How much one screen reader swipe up/down changes the value. Default `step`,
   * or about a tenth of the range (snapped to `step`) when that would take more
   * than 20 swipes end to end.
   */
  accessibilityStep?: number;
  /** Text for the value, shown next to the label and read by screen readers, e.g. (v) => `$${v}`. */
  formatValue?: (value: number) => string;
  /** Show the formatted value next to the label. Default true. */
  showValue?: boolean;
  /** Help text under the slider. */
  hint?: string;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 28;
const TRACK = 4;

/** Snaps `raw` to the nearest step from `min` and keeps it within the range. */
export function snapToStep(raw: number, min: number, max: number, step: number): number {
  const snapped = min + Math.round((raw - min) / step) * step;
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(decimals));
}

/** The value at `x` points from the start of a track `width` points wide. */
export function valueAtPosition(x: number, width: number, min: number, max: number, step: number): number {
  if (width <= 0) return min;
  return snapToStep(min + (x / width) * (max - min), min, max, step);
}

/**
 * Pick a number in a range by dragging. Screen reader users swipe up or down
 * to change it (the "adjustable" role), and hear the formatted value. The
 * whole 44pt-high row takes touches, so the thumb doesn't need to be hit exactly.
 */
export function Slider({
  label,
  hideLabel,
  value,
  onChange,
  onChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  accessibilityStep,
  formatValue = String,
  showValue = true,
  hint,
  disabled,
  testID,
  style,
}: SliderProps): ReactElement {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const span = max - min;
  const fraction = span > 0 ? (Math.min(max, Math.max(min, value)) - min) / span : 0;
  const swipe =
    accessibilityStep ?? (span / step > 20 ? Math.max(step, snapToStep(min + span / 10, min, max, step) - min) : step);

  // the responder is created once; it reads the latest props through this ref
  const live = useRef({ width, min, max, step, value, onChange, onChangeEnd, disabled });
  live.current = { width, min, max, step, value, onChange, onChangeEnd, disabled };
  const startX = useRef(0);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !live.current.disabled,
      onMoveShouldSetPanResponder: () => !live.current.disabled,
      // keep the drag when the finger drifts vertically inside a ScrollView
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const l = live.current;
        // locationX is measured from the row's left edge; the track is inset by half a
        // thumb on each side, and in RTL it starts on the right
        const x = e.nativeEvent.locationX - THUMB / 2;
        startX.current = dirSign() === 1 ? x : l.width - x;
        const v = valueAtPosition(startX.current, l.width, l.min, l.max, l.step);
        if (v !== l.value) l.onChange(v);
      },
      onPanResponderMove: (_, g) => {
        const l = live.current;
        const v = valueAtPosition(startX.current + dirSign() * g.dx, l.width, l.min, l.max, l.step);
        if (v !== l.value) l.onChange(v);
      },
      onPanResponderRelease: (_, g) => {
        const l = live.current;
        l.onChangeEnd?.(valueAtPosition(startX.current + dirSign() * g.dx, l.width, l.min, l.max, l.step));
      },
    })
  ).current;

  const adjust = (dir: 1 | -1) => {
    if (disabled) return;
    const next = snapToStep(value + dir * swipe, min, max, step);
    if (next === value) return;
    onChange(next);
    onChangeEnd?.(next);
  };

  const text = formatValue(value);
  const track = disabled ? theme.colors.line : theme.colors.lineStrong;
  const fill = disabled ? theme.colors.lineStrong : theme.colors.primary;

  return (
    <View style={[{ gap: theme.spacing[1], opacity: disabled ? 0.6 : 1 }, style]}>
      {hideLabel && !showValue ? null : (
        <View
          style={{ flexDirection: "row", justifyContent: "space-between", gap: theme.spacing[3] }}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          <Text style={[theme.text("small", "600"), { color: theme.colors.ink, flexShrink: 1 }]}>{hideLabel ? "" : label}</Text>
          {showValue ? <Text style={[theme.text("small", "600"), { color: theme.colors.primary }]}>{text}</Text> : null}
        </View>
      )}
      <View
        testID={testID}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityState={{ disabled: Boolean(disabled) }}
        accessibilityValue={{ min, max, now: value, text }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => adjust(e.nativeEvent.actionName === "increment" ? 1 : -1)}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width - THUMB)}
        {...pan.panHandlers}
        style={{ height: 44, justifyContent: "center" }}
      >
        {/* the track and thumb don't take touches, so locationX is always relative to this row */}
        <View pointerEvents="none" style={{ height: TRACK, marginHorizontal: THUMB / 2, borderRadius: TRACK / 2, backgroundColor: track }}>
          <View style={{ width: `${fraction * 100}%`, height: TRACK, borderRadius: TRACK / 2, backgroundColor: fill }} />
          <View
            style={{
              position: "absolute",
              top: (TRACK - THUMB) / 2,
              start: `${fraction * 100}%`,
              marginStart: -THUMB / 2,
              width: THUMB,
              height: THUMB,
              borderRadius: THUMB / 2,
              borderWidth: 3,
              borderColor: theme.colors.surfaceRaised,
              backgroundColor: fill,
              boxShadow: theme.shadows.card,
            }}
          />
        </View>
      </View>
      {hint ? (
        <Text variant="small" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
