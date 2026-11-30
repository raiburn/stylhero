import { useEffect, useRef, type ComponentRef, type Ref } from "react";
import { Animated, Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { dirSign, useReducedMotion } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

type Common = {
  ref?: Ref<ComponentRef<typeof View>>;
  value: boolean;
  onValueChange: (value: boolean) => void;
  /** Help text under the label. */
  description?: string;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/** With a `label` the whole row toggles; without one, `accessibilityLabel` is required. */
export type SwitchProps = Common & ({ label: string; accessibilityLabel?: string } | { label?: undefined; accessibilityLabel: string });

const TRACK_W = 52;
const TRACK_H = 32;
const THUMB = 24;
const TRAVEL = TRACK_W - THUMB - (TRACK_H - THUMB);

/**
 * On/off setting that takes effect right away (use Checkbox inside forms
 * that are submitted). Looks the same on iOS and Android, is announced as a
 * switch with its state, and mirrors in right-to-left layouts.
 */
export function Switch({ ref, value, onValueChange, label, description, disabled, accessibilityLabel, testID, style }: SwitchProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const pos = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    if (reduced) pos.setValue(value ? 1 : 0);
    else Animated.timing(pos, { toValue: value ? 1 : 0, duration: 150, useNativeDriver: true }).start();
  }, [value, reduced, pos]);

  const track = (
    <View
      testID={testID ? `${testID}-track` : undefined}
      style={{
        width: TRACK_W,
        height: TRACK_H,
        borderRadius: TRACK_H / 2,
        padding: (TRACK_H - THUMB) / 2,
        // lineStrong keeps the off track at 3:1 against the page (WCAG 1.4.11)
        backgroundColor: value ? theme.colors.primary : theme.colors.lineStrong,
      }}
    >
      <Animated.View
        style={{
          width: THUMB,
          height: THUMB,
          borderRadius: THUMB / 2,
          backgroundColor: value ? theme.colors.onPrimary : theme.colors.surfaceRaised,
          boxShadow: "0 1px 2px #00000040",
          transform: [{ translateX: pos.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL * dirSign()] }) }],
        }}
      />
    </View>
  );

  return (
    <Pressable
      ref={ref}
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={description}
      accessibilityState={{ checked: value, disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      // a bare 52x32 switch still gets a 44pt touch area
      hitSlop={label ? undefined : { top: 6, bottom: 6 }}
      style={[
        label
          ? { flexDirection: "row", alignItems: "center", gap: theme.spacing[3], minHeight: 44 }
          : { alignSelf: "flex-start" },
        { opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      {label ? (
        <View style={{ flex: 1, gap: 2 }}>
          <Text>{label}</Text>
          {description ? <Text variant="small">{description}</Text> : null}
        </View>
      ) : null}
      {track}
    </Pressable>
  );
}
