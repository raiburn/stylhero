import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import type { SpacingToken } from "../theme/tokens";

export type DividerProps = {
  /** A vertical line, e.g. between items in a row. */
  vertical?: boolean;
  /** Indent from the start edge (spacing token), e.g. to line up with list text after an avatar. */
  inset?: SpacingToken;
  /** Space on both sides of the line (spacing token). */
  spacing?: SpacingToken;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/** Hairline separator. Decorative, so screen readers skip it. */
export function Divider({ vertical, inset, spacing, testID, style }: DividerProps) {
  const theme = useTheme();
  const space = spacing ? theme.spacing[spacing] : 0;
  return (
    <View
      testID={testID}
      importantForAccessibility="no"
      accessibilityElementsHidden
      style={[
        vertical
          ? { width: StyleSheet.hairlineWidth, alignSelf: "stretch", marginHorizontal: space }
          : { height: StyleSheet.hairlineWidth, alignSelf: "stretch", marginVertical: space, marginStart: inset ? theme.spacing[inset] : 0 },
        { backgroundColor: theme.colors.line },
        style,
      ]}
    />
  );
}
