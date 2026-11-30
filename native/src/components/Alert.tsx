import { useEffect, type ReactNode } from "react";
import { AccessibilityInfo, Platform, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import type { ColorToken } from "../theme/tokens";
import { IconButton } from "./IconButton";
import { Text } from "./Text";

export type AlertTone = "info" | "success" | "warning" | "danger";

export type AlertProps = Omit<ViewProps, "children" | "style"> & {
  tone?: AlertTone;
  title?: string;
  /** The message. A string is styled for you; pass elements for richer content. */
  children?: ReactNode;
  /** Icon before the text, e.g. a lucide-react-native icon. */
  icon?: ReactNode;
  /** Buttons under the message, e.g. "Retry". */
  action?: ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  dismissLabel?: string;
  /**
   * Read the alert out as soon as it appears (Android live region, iOS
   * announcement). Use it for alerts caused by something the user just did,
   * like a failed save; leave it off for messages that are part of the page.
   */
  announce?: boolean;
  style?: StyleProp<ViewStyle>;
};

const tones: Record<AlertTone, [bg: ColorToken, fg: ColorToken]> = {
  info: ["skySoft", "primary"],
  success: ["successSoft", "success"],
  warning: ["accentSoft", "accentInk"],
  danger: ["dangerSoft", "danger"],
};

/** Inline message about the screen or the last action. */
export function Alert({
  tone = "info",
  title,
  children,
  icon,
  action,
  onDismiss,
  dismissLabel = "Dismiss",
  announce = false,
  style,
  ...props
}: AlertProps) {
  const theme = useTheme();
  const [bg, fg] = tones[tone];
  const spoken = [title, typeof children === "string" ? children : undefined].filter(Boolean).join(". ");

  useEffect(() => {
    if (announce && spoken && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(spoken);
  }, [announce, spoken]);

  return (
    <View
      accessibilityRole={announce ? "alert" : undefined}
      accessibilityLiveRegion={announce ? "polite" : "none"}
      style={[
        {
          flexDirection: "row",
          alignItems: "flex-start",
          gap: theme.spacing[3],
          padding: theme.spacing[4],
          backgroundColor: theme.colors[bg],
          borderRadius: theme.radius.md,
          borderStartWidth: 4,
          borderColor: theme.colors[fg],
        },
        style,
      ]}
      {...props}
    >
      {icon ? (
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {icon}
        </View>
      ) : null}
      <View style={{ flex: 1, gap: theme.spacing[1] }}>
        {/* body weight, not a heading: alerts aren't sections of the page */}
        {title ? <Text variant="strong" style={{ color: theme.colors[fg] }}>{title}</Text> : null}
        {typeof children === "string" ? <Text>{children}</Text> : children}
        {action ? <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing[2], marginTop: theme.spacing[2] }}>{action}</View> : null}
      </View>
      {onDismiss ? (
        <IconButton size="sm" accessibilityLabel={dismissLabel} onPress={onDismiss} style={{ marginTop: -6, marginEnd: -6 }}>
          <Text variant="body" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
            {"✕"}
          </Text>
        </IconButton>
      ) : null}
    </View>
  );
}
