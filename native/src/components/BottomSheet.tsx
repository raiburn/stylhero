import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Dimensions, Modal, PanResponder, Pressable, View, type DimensionValue } from "react-native";
import { useReducedMotion } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type BottomSheetProps = {
  visible: boolean;
  /** Called on the backdrop, dragging the sheet down, the handle, Android back, and the iOS escape gesture. */
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Set to false while closing would lose work; then only your own buttons close it. */
  dismissable?: boolean;
  /** Spoken name of the drag handle, which closes the sheet when activated. Default "Close". */
  closeLabel?: string;
  /** Extra space under the content, e.g. the bottom safe-area inset. */
  bottomInset?: number;
  maxHeight?: DimensionValue;
  testID?: string;
};

const DRAG_CLOSE = 80;

/**
 * Panel that slides up from the bottom for options or a short task. Drag it
 * down or tap outside to close; screen reader users activate the handle,
 * press back, or use the escape gesture. Opens without motion under Reduce Motion.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  dismissable = true,
  closeLabel = "Close",
  bottomInset = 0,
  maxHeight = "90%",
  testID,
}: BottomSheetProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  // stays mounted while the closing animation runs
  const [mounted, setMounted] = useState(visible);
  const offscreen = Dimensions.get("window").height;
  const y = useRef(new Animated.Value(offscreen)).current;
  const close = () => {
    if (dismissable) onClose();
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      if (reduced) y.setValue(0);
      else {
        y.setValue(offscreen);
        Animated.timing(y, { toValue: 0, duration: 250, useNativeDriver: true }).start();
      }
    } else if (reduced) {
      setMounted(false);
    } else {
      // only unmount when the slide-out finished: reopening stops it, and the sheet must stay
      Animated.timing(y, { toValue: offscreen, duration: 200, useNativeDriver: true }).start(({ finished }) => finished && setMounted(false));
    }
  }, [visible, reduced, offscreen, y]);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > DRAG_CLOSE || g.vy > 1) closeRef.current();
        // snap back when not closing (or when dismissable is false)
        Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
      },
    })
  ).current;

  return (
    <Modal visible={mounted} transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <Pressable
          testID={testID ? `${testID}-backdrop` : undefined}
          onPress={close}
          importantForAccessibility="no"
          accessibilityElementsHidden
          style={{ position: "absolute", top: 0, bottom: 0, start: 0, end: 0, backgroundColor: theme.scheme === "dark" ? "#000000a6" : "#0b1b3380" }}
        />
        <Animated.View
          testID={testID}
          accessibilityViewIsModal
          onAccessibilityEscape={close}
          style={{
            maxHeight,
            paddingBottom: theme.spacing[6] + bottomInset,
            borderTopStartRadius: theme.radius.lg,
            borderTopEndRadius: theme.radius.lg,
            backgroundColor: theme.colors.surfaceRaised,
            boxShadow: theme.shadows.dialog,
            transform: [{ translateY: y }],
          }}
        >
          <View {...pan.panHandlers}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={closeLabel}
              accessibilityState={{ disabled: !dismissable }}
              onPress={close}
              style={{ height: 44, alignItems: "center", justifyContent: "center" }}
            >
              <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: theme.colors.lineStrong }} />
            </Pressable>
            {title ? (
              <Text variant="h3" style={{ paddingHorizontal: theme.spacing[6], paddingBottom: theme.spacing[3] }}>
                {title}
              </Text>
            ) : null}
          </View>
          <View style={{ paddingHorizontal: theme.spacing[6], flexShrink: 1 }}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  );
}
