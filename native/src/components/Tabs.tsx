import { useEffect, useRef, type ComponentRef, type ReactElement, type ReactNode } from "react";
import { Pressable, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type TabItem<T extends string> = {
  value: T;
  label: string;
  /** Shown under the tab bar while this tab is selected. Leave it out to use the bar alone. */
  content?: ReactNode;
  disabled?: boolean;
};

export type TabsProps<T extends string> = {
  tabs: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Names the tab bar for screen readers, e.g. "Build sections". */
  accessibilityLabel?: string;
  /**
   * Let the bar scroll sideways instead of sharing the width equally. Default
   * true with more than three tabs. Labels never shrink or wrap when scrolling.
   */
  scrollable?: boolean;
  /** Keep every tab's content mounted (hidden when not selected), e.g. to keep scroll position or form input. */
  keepMounted?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const INDICATOR = 3;

/**
 * A row of tabs with an underline on the selected one, and the selected tab's
 * content below. Use it for sections of one screen; for two to five views of
 * the same content, `SegmentedControl` is lighter. Tabs say their position
 * ("tab, 2 of 4"); a scrollable bar keeps the selected tab in view.
 */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  accessibilityLabel,
  scrollable = tabs.length > 3,
  keepMounted,
  testID,
  style,
}: TabsProps<T>): ReactElement {
  const theme = useTheme();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const positions = useRef(new Map<string, { x: number; width: number }>());
  const viewport = useRef(0);

  // keep the selected tab in view, e.g. when `value` changes from a swipe or a link
  useEffect(() => {
    const p = positions.current.get(value);
    if (scrollable && p && scroller.current) {
      scroller.current.scrollTo({ x: Math.max(0, p.x - (viewport.current - p.width) / 2), animated: true });
    }
  }, [value, scrollable]);

  const items = tabs.map((t, i) => {
    const selected = t.value === value;
    return (
      <Pressable
        key={t.value}
        accessibilityRole="tab"
        accessibilityLabel={t.label}
        accessibilityState={{ selected, disabled: Boolean(t.disabled) }}
        aria-setsize={tabs.length}
        aria-posinset={i + 1}
        disabled={t.disabled}
        onPress={() => !selected && onChange(t.value)}
        onLayout={(e) => positions.current.set(t.value, { x: e.nativeEvent.layout.x, width: e.nativeEvent.layout.width })}
        style={({ pressed }) => ({
          flex: scrollable ? undefined : 1,
          minHeight: 44,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: theme.spacing[4],
          paddingVertical: theme.spacing[2],
          backgroundColor: pressed ? theme.colors.surfaceSunken : "transparent",
          borderBottomWidth: INDICATOR,
          borderBottomColor: selected ? theme.colors.primary : "transparent",
          opacity: t.disabled ? 0.5 : 1,
        })}
      >
        <Text
          numberOfLines={scrollable ? 1 : undefined}
          maxFontSizeMultiplier={1.5}
          style={[theme.text("body", selected ? "700" : "600"), { color: selected ? theme.colors.primary : theme.colors.inkMuted, textAlign: "center" }]}
        >
          {t.label}
        </Text>
      </Pressable>
    );
  });

  const bar = { borderBottomWidth: 1, borderBottomColor: theme.colors.line };
  const anyContent = tabs.some((t) => t.content !== undefined);

  return (
    <View testID={testID} style={style}>
      {scrollable ? (
        <ScrollView
          ref={scroller}
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="tablist"
          accessibilityLabel={accessibilityLabel}
          onLayout={(e) => (viewport.current = e.nativeEvent.layout.width)}
          style={[{ flexGrow: 0 }, bar]}
        >
          {items}
        </ScrollView>
      ) : (
        <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={[{ flexDirection: "row" }, bar]}>
          {items}
        </View>
      )}
      {anyContent
        ? tabs.map((t) =>
            t.value === value ? (
              <View key={t.value} testID={testID ? `${testID}-panel-${t.value}` : undefined}>
                {t.content}
              </View>
            ) : keepMounted ? (
              <View key={t.value} style={{ display: "none" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                {t.content}
              </View>
            ) : null
          )
        : null}
    </View>
  );
}
