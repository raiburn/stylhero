import type { ReactNode } from "react";
import { Modal, Pressable, View } from "react-native";
import { useReducedMotion } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type DialogProps = {
  visible: boolean;
  /** Called on the backdrop, Android back, and the iOS escape gesture (unless `dismissable` is false). */
  onClose: () => void;
  title: string;
  /** Body. A string is styled for you. */
  children?: ReactNode;
  /** Buttons at the bottom, e.g. Cancel and Delete. They wrap onto their own rows when space is short. */
  actions?: ReactNode;
  /** Set to false for a decision the user must make; then only the actions close it. */
  dismissable?: boolean;
  testID?: string;
};

/** Centered modal dialog. Screen readers stay inside it while it's open, and the title is read first. */
export function Dialog({ visible, onClose, title, children, actions, dismissable = true, testID }: DialogProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const close = () => {
    if (dismissable) onClose();
  };

  return (
    <Modal testID={testID ? `${testID}-modal` : undefined} visible={visible} transparent animationType={reduced ? "none" : "fade"} statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: theme.spacing[6] }}>
        <Pressable
          testID={testID ? `${testID}-backdrop` : undefined}
          onPress={close}
          // the backdrop is for touch only; screen readers close with back / escape
          importantForAccessibility="no"
          accessibilityElementsHidden
          style={{ position: "absolute", top: 0, bottom: 0, start: 0, end: 0, backgroundColor: theme.scheme === "dark" ? "#000000a6" : "#0b1b3380" }}
        />
        <View
          testID={testID}
          accessibilityViewIsModal
          onAccessibilityEscape={close}
          style={{
            width: "100%",
            maxWidth: 420,
            gap: theme.spacing[3],
            padding: theme.spacing[6],
            borderRadius: theme.radius.lg,
            backgroundColor: theme.colors.surfaceRaised,
            boxShadow: theme.shadows.dialog,
          }}
        >
          <Text variant="h3">{title}</Text>
          {typeof children === "string" ? <Text tone="muted">{children}</Text> : children}
          {actions ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: theme.spacing[2], marginTop: theme.spacing[2] }}>
              {actions}
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
