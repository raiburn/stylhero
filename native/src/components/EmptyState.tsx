import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type EmptyStateProps = {
  /** Illustration or large icon. Decorative: hidden from screen readers. */
  icon?: ReactNode;
  title: string;
  description?: string;
  /** What to do next, e.g. a Button "Create your first build". */
  action?: ReactNode;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/** Placeholder for an empty list or a search with no results. The title is a heading. */
export function EmptyState({ icon, title, description, action, testID, style }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View
      testID={testID}
      style={[{ alignItems: "center", gap: theme.spacing[3], paddingVertical: theme.spacing[8], paddingHorizontal: theme.spacing[6] }, style]}
    >
      {icon ? (
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ marginBottom: theme.spacing[1] }}>
          {icon}
        </View>
      ) : null}
      <Text variant="h3" style={{ textAlign: "center" }}>
        {title}
      </Text>
      {description ? (
        <Text tone="muted" style={{ textAlign: "center", maxWidth: 360 }}>
          {description}
        </Text>
      ) : null}
      {action ? <View style={{ marginTop: theme.spacing[2] }}>{action}</View> : null}
    </View>
  );
}
