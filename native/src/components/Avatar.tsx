import { useState } from "react";
import { Image, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import type { ColorToken } from "../theme/tokens";
import { Text } from "./Text";

export type AvatarProps = {
  /** The person's or thing's name: the spoken label and the source of the initials. */
  name: string;
  /** Photo. Falls back to initials while missing or if it fails to load. */
  source?: ImageSourcePropType;
  /** "sm" 32, "md" 40 (default), "lg" 56, or a size in points. */
  size?: "sm" | "md" | "lg" | number;
  /** Hide from screen readers when the name is already shown next to it (e.g. in a ListItem). */
  decorative?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const sizes = { sm: 32, md: 40, lg: 56 } as const;
const palettes: [bg: ColorToken, fg: ColorToken][] = [
  ["primarySoft", "primary"],
  ["skySoft", "primary"],
  ["accentSoft", "accentInk"],
  ["successSoft", "success"],
  ["dangerSoft", "danger"],
];

/** First letters of the first and last words, e.g. "Ada Lovelace" → "AL". Works with accented and non-Latin letters. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  const first = (w: string) => Array.from(w)[0] ?? "";
  return (first(words[0]) + (words.length > 1 ? first(words[words.length - 1]) : "")).toUpperCase();
}

/** The same name always gets the same color. */
function paletteFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0;
  return palettes[h % palettes.length];
}

/** Round photo or initials for a person, team or product. */
export function Avatar({ name, source, size = "md", decorative, testID, style }: AvatarProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const dim = typeof size === "number" ? size : sizes[size];
  const [bg, fg] = paletteFor(name);
  const showImage = source && !failed;

  return (
    <View
      testID={testID}
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : "image"}
      accessibilityLabel={decorative ? undefined : name}
      importantForAccessibility={decorative ? "no-hide-descendants" : undefined}
      accessibilityElementsHidden={decorative}
      style={[
        {
          width: dim,
          height: dim,
          borderRadius: dim / 2,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.colors[bg],
        },
        style,
      ]}
    >
      {showImage ? (
        <Image testID={testID ? `${testID}-image` : undefined} source={source} onError={() => setFailed(true)} style={{ width: dim, height: dim }} accessibilityIgnoresInvertColors />
      ) : (
        // fixed-size circle, so the initials don't scale with the font size setting
        <Text maxFontSizeMultiplier={1} style={[theme.text("body", "700"), { color: theme.colors[fg], fontSize: Math.round(dim * 0.4), lineHeight: Math.round(dim * 0.5) }]}>
          {initials(name)}
        </Text>
      )}
    </View>
  );
}
