import { useState, type ReactElement, type ReactNode } from "react";
import { LayoutAnimation, Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { useReducedMotion } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type AccordionItem = {
  value: string;
  title: string;
  /** Second line under the title, e.g. a summary of what's inside. */
  subtitle?: string;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionProps = {
  items: AccordionItem[];
  /** Let several sections be open at once. Default false: opening one closes the others. */
  multiple?: boolean;
  /** Open sections, when you control them. */
  expanded?: string[];
  /** Open sections at first, when the accordion controls them. */
  defaultExpanded?: string[];
  onChange?: (expanded: string[]) => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Sections that open and close under their title. Each title row is a button
 * that says whether it's expanded; closed content isn't rendered, so screen
 * readers skip it. Opens without animation under Reduce Motion.
 */
export function Accordion({ items, multiple, expanded, defaultExpanded = [], onChange, testID, style }: AccordionProps): ReactElement {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const [own, setOwn] = useState(defaultExpanded);
  const open = expanded ?? own;

  const toggle = (v: string) => {
    const next = open.includes(v) ? open.filter((x) => x !== v) : multiple ? [...open, v] : [v];
    if (!reduced) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (expanded === undefined) setOwn(next);
    onChange?.(next);
  };

  return (
    <View testID={testID} style={[{ borderTopWidth: 1, borderTopColor: theme.colors.line }, style]}>
      {items.map((item) => {
        const isOpen = open.includes(item.value);
        return (
          <View key={item.value} style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.line }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.subtitle ? `${item.title}, ${item.subtitle}` : item.title}
              accessibilityState={{ expanded: isOpen, disabled: Boolean(item.disabled) }}
              disabled={item.disabled}
              onPress={() => toggle(item.value)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: theme.spacing[3],
                minHeight: 44,
                paddingVertical: theme.spacing[3],
                paddingHorizontal: theme.spacing[1],
                backgroundColor: pressed ? theme.colors.surfaceSunken : "transparent",
                opacity: item.disabled ? 0.5 : 1,
              })}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="strong">{item.title}</Text>
                {item.subtitle ? <Text variant="small">{item.subtitle}</Text> : null}
              </View>
              <Chevron open={isOpen} color={theme.colors.inkMuted} />
            </Pressable>
            {isOpen ? (
              <View testID={testID ? `${testID}-${item.value}` : undefined} style={{ paddingHorizontal: theme.spacing[1], paddingBottom: theme.spacing[4] }}>
                {item.content}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/** Down when closed, up when open; drawn with two borders, so no icon library is needed. */
function Chevron({ open, color }: { open: boolean; color: string }) {
  return (
    <View
      importantForAccessibility="no"
      accessibilityElementsHidden
      style={{
        width: 9,
        height: 9,
        marginTop: open ? 4 : -4,
        borderRightWidth: 2,
        borderBottomWidth: 2,
        borderColor: color,
        transform: [{ rotate: open ? "-135deg" : "45deg" }],
      }}
    />
  );
}
