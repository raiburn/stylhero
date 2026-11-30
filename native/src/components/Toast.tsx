import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Pressable, View } from "react-native";
import { useReducedMotion, useScreenReader } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export type ToastTone = "neutral" | "success" | "danger";

export type ToastOptions = {
  message: string;
  tone?: ToastTone;
  /** One short action, e.g. { label: "Undo", onPress: restore }. Pressing it also closes the toast. */
  action?: { label: string; onPress: () => void };
  /**
   * Milliseconds before it closes. Default 4000, or 7000 with an action.
   * `Infinity` keeps it until closed. While a screen reader is on, toasts
   * with an action stay until closed, so there is time to reach the button.
   */
  duration?: number;
};

export type ToastApi = {
  /** Shows a toast (replacing the current one) and returns its id. */
  show: (toast: ToastOptions | string) => number;
  dismiss: (id?: number) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export type ToastProviderProps = {
  children: ReactNode;
  /** Distance from the bottom edge, e.g. your safe-area inset plus a tab bar. Default 24. */
  bottomOffset?: number;
};

type Current = ToastOptions & { id: number };

/** Put it once near the root (inside ThemeProvider), then call `useToast().show()`. */
export function ToastProvider({ children, bottomOffset }: ToastProviderProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const screenReader = useScreenReader();
  const [toast, setToast] = useState<Current | null>(null);
  const nextId = useRef(1);
  const fade = useRef(new Animated.Value(0)).current;

  const dismiss = useCallback((id?: number) => setToast((t) => (t && (id === undefined || t.id === id) ? null : t)), []);
  const show = useCallback((input: ToastOptions | string) => {
    const opts = typeof input === "string" ? { message: input } : input;
    const id = nextId.current++;
    setToast({ ...opts, id });
    // Read it out on both platforms; the toast itself isn't focused, so it doesn't interrupt.
    AccessibilityInfo.announceForAccessibility(opts.action ? `${opts.message}. ${opts.action.label} available.` : opts.message);
    return id;
  }, []);

  useEffect(() => {
    if (!toast) return;
    if (reduced) fade.setValue(1);
    else {
      fade.setValue(0);
      Animated.timing(fade, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    }
    const duration = toast.action && screenReader ? Infinity : toast.duration ?? (toast.action ? 7000 : 4000);
    if (!Number.isFinite(duration)) return;
    const timer = setTimeout(() => dismiss(toast.id), duration);
    return () => clearTimeout(timer);
  }, [toast, reduced, screenReader, fade, dismiss]);

  const api = useMemo(() => ({ show, dismiss }), [show, dismiss]);
  const accent = toast?.tone === "success" ? theme.colors.success : toast?.tone === "danger" ? theme.colors.danger : null;

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <View pointerEvents="box-none" style={{ position: "absolute", start: 0, end: 0, bottom: bottomOffset ?? theme.spacing[6], alignItems: "center", paddingHorizontal: theme.spacing[4] }}>
          <Animated.View
            testID="toast"
            style={{
              opacity: fade,
              width: "100%",
              maxWidth: 480,
              flexDirection: "row",
              alignItems: "center",
              gap: theme.spacing[3],
              minHeight: 48,
              paddingStart: theme.spacing[4],
              paddingEnd: toast.action ? theme.spacing[2] : theme.spacing[4],
              paddingVertical: theme.spacing[2],
              borderRadius: theme.radius.md,
              // inverted surface: dark toast on light screens and the other way round
              backgroundColor: theme.colors.ink,
              borderStartWidth: accent ? 4 : 0,
              borderColor: accent ?? "transparent",
              boxShadow: theme.shadows.dialog,
            }}
          >
            <Text style={{ flex: 1, color: theme.colors.surface }}>{toast.message}</Text>
            {toast.action ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={toast.action.label}
                onPress={() => {
                  toast.action?.onPress();
                  dismiss(toast.id);
                }}
                style={({ pressed }) => ({
                  minHeight: 44,
                  minWidth: 44,
                  justifyContent: "center",
                  paddingHorizontal: theme.spacing[3],
                  borderRadius: theme.radius.sm,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Text style={[theme.text("body", "700"), { color: theme.colors.surface, textDecorationLine: "underline" }]}>{toast.action.label}</Text>
              </Pressable>
            ) : null}
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

/** `show` and `dismiss` toasts. Needs a ToastProvider above it. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast() needs a <ToastProvider> above it (put one inside your ThemeProvider).");
  return api;
}
