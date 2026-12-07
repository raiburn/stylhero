# @stylhero/native

Stylhero for React Native and Expo. Same `tokens.json` as [`@stylhero/ui`](../ui), so a web app and a mobile app built with Stylhero share colors, type, spacing, radii and shadows automatically.

**[Docs](https://raiburn.github.io/stylhero/native/)**: a page per component with an example, its props, and screen reader notes.

Requires React 19 and React Native 0.78+. Card shadows use the `boxShadow` style, which needs the New Architecture (the default since RN 0.76 / Expo SDK 52).

## Use it

```bash
npm install @stylhero/native
```

```tsx
import { ThemeProvider, Card, Badge, Button, Text } from "@stylhero/native";

export default function App() {
  return (
    <ThemeProvider>{/* follows the device light/dark setting */}
      <Card title="Budget 1440p build" subtitle="$1,500" action={<Badge tone="success">Compatible</Badge>}>
        <Text>8 parts, ~140 FPS in Cyberpunk 2077</Text>
        <Button onPress={save}>Save build</Button>
      </Card>
    </ThemeProvider>
  );
}
```

### Fonts

Without configuration the components use the system font. To use Plus Jakarta Sans, load it (e.g. with `@expo-google-fonts/plus-jakarta-sans`) and map token families + weights to the loaded names:

```tsx
const jakarta = { "400": "PlusJakartaSans_400Regular", "500": "PlusJakartaSans_500Medium",
  "600": "PlusJakartaSans_600SemiBold", "700": "PlusJakartaSans_700Bold", "800": "PlusJakartaSans_800ExtraBold" };

<ThemeProvider fonts={(family, weight) => (family === "mono" ? undefined : jakarta[weight])}>
```

Define the resolver outside the component (or memoize it) so the theme isn't rebuilt every render.

### Toasts

```tsx
<ThemeProvider>
  <ToastProvider bottomOffset={insets.bottom + 72 /* above a tab bar */}>
    <App />
  </ToastProvider>
</ThemeProvider>

// in any screen
const toast = useToast();
toast.show({ message: "Part removed", action: { label: "Undo", onPress: restore } });
```

### Theme in your own components

```tsx
const theme = useTheme();
<View style={{ padding: theme.spacing[4], backgroundColor: theme.colors.surfaceRaised, borderRadius: theme.radius.lg }}>
  <RNText style={[theme.text("h3"), { color: theme.colors.ink }]}>…</RNText>
</View>
```

## Components

| Component | Notes |
| --- | --- |
| `ThemeProvider`, `useTheme` | `colorScheme="system" \| "light" \| "dark"`, optional `fonts` resolver |
| `Text` | Variants from tokens (`display`, `h1`–`h3`, `body`, `small`, `label`, `mono`, `strong`) and tones |
| `Stack` | Flex row/column with token gaps and padding |
| `Button` | `primary`, `secondary`, `ghost`, `danger`; `sm`/`md`/`lg`; `loading`; `icon`; `fullWidth` |
| `IconButton` | Icon-only; `accessibilityLabel` is required |
| `Badge` | `neutral`, `primary`, `info`, `accent`, `success`, `danger` |
| `Card` | Title, subtitle, action slot, footer; `elevated` or `outlined`; whole card pressable with `onPress` |
| `TextField` | Label, hint, error, leading/trailing slots, disabled, `counter`, `inputStyle` |
| `ListItem` | Title, subtitle, leading/trailing slots, chevron; pressable rows |
| `Avatar` | Photo with initials fallback (same name, same color); `sm`/`md`/`lg` or a number; `decorative` |
| `Divider` | Hairline; `vertical`, `inset`, `spacing` |
| **Feedback** | |
| `Spinner` | Themed `ActivityIndicator` announced as a busy progress bar named by `label`; `showLabel` shows the label beside it |
| `ProgressBar` | `value` 0–1, or no value for indeterminate; `label`, `hideLabel`, `tone` |
| `Skeleton` | Placeholder shapes (`width`, `height`, `radius`, `circle`); hidden from screen readers |
| `Alert` | `info`, `success`, `warning`, `danger`; title, icon, action, `onDismiss`; `announce` |
| `EmptyState` | Icon, title (a heading), description, action |
| `ToastProvider`, `useToast` | `show("Saved")` or `show({ message, tone, action, duration })`; `dismiss(id)` |
| **Inputs** | |
| `Switch` | Labelled row (`label`, `description`) or bare with `accessibilityLabel` |
| `Checkbox` | `checked` true/false/`"mixed"`, `label`, `description`, `error` |
| `RadioGroup` | `label` (`hideLabel`), `options` (`value`, `label`, `description`, `disabled`), `variant="list" \| "card"` (tiles that stack at large text), `horizontal`, `error` |
| `Chip` | Filter chip (`selected` + `onPress`; `selectionRole="checkbox"` for multi-select, `"radio"` for single choice), removable (`onRemove`), or a plain tag |
| `SegmentedControl` | 2–5 options (strings or `{ value, label }`); the mobile form of Tabs |
| `Select` | `label`, `options` (`value`, `label`, `description`, `disabled`), `placeholder`, `hint`, `error`; opens a bottom sheet of options |
| `NumberInput` | `value` (number or null), `min`, `max`, `step`, `prefix`/`suffix`; − and + buttons; clamps on blur |
| `Slider` | `value`, `min`, `max`, `step`, `formatValue`, `onChangeEnd`, `accessibilityStep`, `hideLabel`, `showValue` |
| `DatePicker` | `value` (Date or null), `min`, `max`, `isDateDisabled`, `locale`, `weekStartsOn`, `formatDate`; month calendar in a bottom sheet, no extra dependency |
| `Textarea` | `TextField` props plus `rows` and a character count with `maxLength` (`showCount`) |
| **Navigation** | |
| `Tabs` | `tabs` (`value`, `label`, `content`, `disabled`), `scrollable` (default with 4+ tabs), `keepMounted` |
| `Accordion` | `items` (`title`, `subtitle`, `content`, `disabled`), `multiple`, `expanded`/`defaultExpanded` + `onChange` |
| `Stepper` | `steps`, `current`, `variant="bar" \| "dots"`, `onStepPress` to go back, `formatPosition` |
| **Overlays** | |
| `Dialog` | `visible`, `onClose`, `title`, body, `actions`; `dismissable={false}` for required decisions |
| `BottomSheet` | Slides up; drag down, backdrop, handle, back or escape closes; `bottomInset` for the safe area |
| `useReducedMotion`, `useScreenReader` | Live device settings, for your own components |

## Accessibility

Built in, not opt-in:

- **Touch targets:** every pressable is at least 44×44pt. Small buttons keep their look and get the extra area through `hitSlop`.
- **Roles and state:** buttons expose `button` with `disabled` and `busy`; `h1`–`h3` and `display` expose `header` so screen reader users can jump between sections.
- **Font scaling:** text follows the user's font size setting (headings up to 1.5×, body up to 2×). Buttons use `minHeight` and wrapping labels, so they grow instead of clipping.
- **Forms:** `TextField` is labelled by its visible label; the hint or error is the accessibility hint; errors set `aria-invalid`, use a polite live region on Android, and are announced on iOS. If your screen moves focus to the first invalid field (or shows an error summary), pass `announceError={false}` so errors aren't read twice. The border uses `lineStrong`, which keeps 3:1 contrast (WCAG 1.4.11).
- **Long labels:** `Button` labels wrap instead of being cut off at large text sizes; pass `numberOfLines` to cap them.
- **Rows read as one element:** `ListItem` and pressable `Card` combine title and subtitle into one label; decorative chevrons are hidden from screen readers.
- **Feedback is spoken:** `Spinner` and `ProgressBar` are progress bars with their value. Toasts are announced without taking focus, and toasts with an action stay open while a screen reader is on, so there is time to reach the button. `Alert` with `announce` is read out when it appears.
- **Form inputs:** `Select` is a button that says its value ("Resolution, 1440p") and opens a sheet of radios; after choosing, focus returns to the field. `NumberInput`'s buttons are named after the field ("Increase Quantity") and announce each new value; the allowed range is read after the hint, unless the hint already says it. `Slider` is adjustable: swipe up or down to change it, with the formatted value read out. `Textarea` reads its character limit in the hint. `DatePicker` names every day with its full date and announces the month when it changes.
- **Controls:** `Switch`, `Checkbox`, radios, chips and segments expose their role and checked/selected state; radios and segments also say their position ("2 of 3"). The whole row of a labelled switch, checkbox or radio is the touch target. Off-state borders and tracks use `lineStrong` (3:1).
- **Navigation:** tabs say their position and selection; accordion titles are buttons that say "expanded"/"collapsed", and closed sections aren't in the screen reader's path; the stepper reads "Step 2 of 4: Games" as one phrase and announces step changes.
- **Overlays:** `Dialog` and `BottomSheet` keep the screen reader inside them and close with Android back and the iOS escape gesture. The sheet's drag handle is a "Close" button for screen reader users.
- **Motion:** animations (indeterminate progress, skeleton pulse, switch, toast, sheet) are skipped when Reduce Motion / Remove animations is on.
- **Right-to-left:** layouts use start/end, and sideways motion (switch thumb, progress) is mirrored when `I18nManager.isRTL` is set.
- **Contrast:** the color pairs are checked against WCAG AA when tokens are built (see `ui/scripts/build-tokens.mjs`).

## Develop

```bash
npm install
npm run tokens     # regenerate src/theme/tokens.ts from ../tokens.json
npm test           # Jest + React Native Testing Library
npm run typecheck
npm run build      # tokens + tsc -> dist/
```

`src/theme/tokens.ts` is generated: edit `tokens.json` at the repo root and run `npm run tokens`. CI fails if the generated file is out of date.
