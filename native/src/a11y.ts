import { useEffect, useState } from "react";
import { AccessibilityInfo, I18nManager } from "react-native";

/**
 * True when the user turned on Reduce Motion (iOS) or Remove animations
 * (Android). Animated components skip their motion when it is on.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled())
      .then((v) => live && setReduced(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
  return reduced;
}

/** True while VoiceOver or TalkBack is running. */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.resolve(AccessibilityInfo.isScreenReaderEnabled())
      .then((v) => live && setOn(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("screenReaderChanged", setOn);
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
  return on;
}

/**
 * 1 in left-to-right layouts, -1 in right-to-left ones. React Native mirrors
 * flex layouts on its own but not transforms, so sideways motion is
 * multiplied by this.
 */
export const dirSign = (): 1 | -1 => (I18nManager.isRTL ? -1 : 1);
