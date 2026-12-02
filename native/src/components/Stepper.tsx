import { Fragment, type ReactElement, type ReactNode } from "react";
import { Pressable, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type StepperProps = {
  /** Step names in order, e.g. ["Budget", "Games", "Look", "Review"]. */
  steps: string[];
  /** Index of the current step, from 0. */
  current: number;
  /**
   * "bar" (default): "Step 2 of 4" with the current step's name over a
   * segmented bar; fits any number of steps and any text size.
   * "dots": numbered circles with names under them, for up to four short
   * names. Falls back to "bar" when the user's text size is large.
   */
  variant?: "bar" | "dots";
  /** Lets people go back: completed steps become buttons that call this with their index. */
  onStepPress?: (index: number) => void;
  /** Builds the spoken and visible "Step 2 of 4". */
  formatPosition?: (step: number, total: number) => string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const DOT = 28;
/** Above this font scale the dots variant shows the bar instead: four names side by side don't fit. */
export const DOTS_MAX_FONT_SCALE = 1.3;

const defaultPosition = (step: number, total: number) => `Step ${step} of ${total}`;

/**
 * Where you are in a multi-step flow. The position is read as one phrase
 * ("Step 2 of 4: Games") and announced politely when it changes.
 */
export function Stepper({ steps, current, variant = "bar", onStepPress, formatPosition = defaultPosition, testID, style }: StepperProps): ReactElement {
  const theme = useTheme();
  const large = useWindowDimensions().fontScale > DOTS_MAX_FONT_SCALE;
  const total = steps.length;
  const index = Math.min(Math.max(current, 0), total - 1);
  const position = formatPosition(index + 1, total);
  const name = steps[index];

  if (variant === "dots" && !large) {
    return (
      <View testID={testID} style={[{ flexDirection: "row", alignItems: "flex-start" }, style]}>
        {steps.map((step, i) => {
          const state = i < index ? "completed" : i === index ? "current" : "upcoming";
          const pressable = Boolean(onStepPress) && i < index;
          return (
            <Fragment key={`${i}-${step}`}>
              {i > 0 ? (
                <View
                  style={{ flex: 1, height: 2, marginTop: 21, backgroundColor: i <= index ? theme.colors.primary : theme.colors.lineStrong }}
                />
              ) : null}
              {/* a plain View when it can't be pressed, so it isn't announced as a dimmed button */}
              <StepCell
                pressable={pressable}
                label={`${formatPosition(i + 1, total)}: ${step}, ${state}`}
                current={i === index}
                onPress={() => onStepPress?.(i)}
              >
                <Dot theme={theme} state={state} n={i + 1} />
                <Text
                  variant="small"
                  numberOfLines={2}
                  style={{ textAlign: "center", color: state === "upcoming" ? theme.colors.inkMuted : theme.colors.ink, fontWeight: state === "current" ? "700" : undefined }}
                >
                  {step}
                </Text>
              </StepCell>
            </Fragment>
          );
        })}
      </View>
    );
  }

  return (
    <View testID={testID} style={[{ gap: theme.spacing[2] }, style]}>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`${position}: ${name}`}
        accessibilityValue={{ min: 1, max: total, now: index + 1 }}
        accessibilityLiveRegion="polite"
        style={{ gap: theme.spacing[2] }}
      >
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: theme.spacing[2] }}>
          <Text variant="small" style={{ color: theme.colors.inkMuted }}>
            {position}
          </Text>
          <Text variant="strong">{name}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: theme.spacing[1] }}>
          {steps.map((step, i) => (
            <View
              key={`${i}-${step}`}
              style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= index ? theme.colors.primary : theme.colors.lineStrong }}
            />
          ))}
        </View>
      </View>
      {onStepPress && index > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Back to ${steps[index - 1]}`}
          onPress={() => onStepPress(index - 1)}
          hitSlop={8}
          style={{ alignSelf: "flex-start", minHeight: 44, justifyContent: "center" }}
        >
          <Text variant="small" style={{ color: theme.colors.primary, fontWeight: "600" }}>
            {`‹ Back to ${steps[index - 1]}`}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function StepCell({ pressable, label, current, onPress, children }: { pressable: boolean; label: string; current: boolean; onPress: () => void; children: ReactNode }) {
  const theme = useTheme();
  const props = {
    accessible: true,
    accessibilityLabel: label,
    "aria-current": current ? ("step" as const) : undefined,
    // live region on the current step so a change of step is read on Android
    accessibilityLiveRegion: current ? ("polite" as const) : ("none" as const),
    style: { alignItems: "center" as const, gap: theme.spacing[1], minWidth: 44, minHeight: 44, paddingTop: 7, maxWidth: 88 },
  };
  return pressable ? (
    <Pressable {...props} accessibilityRole="button" onPress={onPress}>
      {children}
    </Pressable>
  ) : (
    <View {...props}>{children}</View>
  );
}

function Dot({ theme, state, n }: { theme: Theme; state: "completed" | "current" | "upcoming"; n: number }) {
  const filled = state !== "upcoming";
  return (
    <View
      style={{
        width: DOT,
        height: DOT,
        borderRadius: DOT / 2,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: filled ? theme.colors.primary : theme.colors.lineStrong,
        backgroundColor: state === "completed" ? theme.colors.primary : state === "current" ? theme.colors.primarySoft : theme.colors.surfaceRaised,
      }}
    >
      {state === "completed" ? (
        // a check mark drawn with two borders, so no icon library is needed
        <View style={{ width: 6, height: 11, marginTop: -2, borderRightWidth: 2, borderBottomWidth: 2, borderColor: theme.colors.onPrimary, transform: [{ rotate: "45deg" }] }} />
      ) : (
        <Text maxFontSizeMultiplier={1.2} style={[theme.text("small", "700"), { color: filled ? theme.colors.primary : theme.colors.inkMuted }]}>
          {String(n)}
        </Text>
      )}
    </View>
  );
}
