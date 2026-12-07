// Screen reader notes for the React Native docs pages (ui/docs/pages.mjs), written
// by hand from each component's accessibility props. The Jest tests in __tests__/
// check the roles, labels and states described here.
// `gestures`: [gesture, what it does] with VoiceOver / TalkBack on. `a11y`: short notes.

const target = "At least 44×44pt to touch, even at `size=\"sm\"` (the extra area comes from `hitSlop`).";
const field = "The visible label is the accessible name; the hint, or the error when there is one, is read as the accessibility hint.";
const row = "The whole row (control, label and description) is one touch target and is read as one element.";
const overlay = "Screen readers stay inside it while it's open. Android back and the iOS escape gesture (two-finger Z) close it unless `dismissable={false}`.";

export const notes = {
  ThemeProvider: { a11y: ["Colors come from tokens whose text and control pairs are checked against WCAG AA in light and dark mode when the tokens are built."] },
  Text: { a11y: ["`h1`–`h3` and `display` are headers, so screen reader users can jump between sections with the headings rotor.", "Follows the user's font size setting: headings up to 1.5×, body text up to 2×."] },
  Stack: { a11y: ["Layout only: nothing is added for screen readers. Spacing comes from tokens, and `start`/`end` alignment mirrors for right-to-left languages."] },
  Button: {
    gestures: [["Double-tap", "Presses it"]],
    a11y: ["A `button`; `disabled` and `loading` are announced (loading as busy).", target, "Uses `minHeight`, and the label wraps at large text sizes instead of being cut off. `numberOfLines` caps it."],
  },
  IconButton: {
    gestures: [["Double-tap", "Presses it"]],
    a11y: ["`accessibilityLabel` is required, since there's no visible text.", target],
  },
  Badge: { a11y: ["Read as plain text. Don't rely on its color alone: the word carries the meaning."] },
  Card: {
    gestures: [["Double-tap", "Opens it, with `onPress`"]],
    a11y: ["With `onPress` the whole card is one button, read as its title and subtitle; pass `accessibilityLabel` when that isn't enough. Don't put other buttons inside a pressable card."],
  },
  ListItem: {
    gestures: [["Double-tap", "Presses the row, with `onPress`"]],
    a11y: ["Title and subtitle are read as one element. The chevron is decorative and hidden from screen readers.", "Pressable rows are buttons with a 44pt minimum height."],
  },
  Avatar: { a11y: ["An image named after the person. Use `decorative` when the name is already next to it, so it isn't read twice."] },
  Divider: { a11y: ["Hidden from screen readers."] },
  Spinner: { a11y: ["A progress bar named by `label` (\"Loading\" by default), so screen readers say what's loading. The spinning icon itself is hidden."] },
  ProgressBar: { a11y: ["A progress bar with its value as a percentage; without `value` it's indeterminate.", "The indeterminate animation is skipped when Reduce Motion is on."] },
  Skeleton: { a11y: ["Hidden from screen readers; put a `Spinner` or text nearby to say something is loading.", "The pulse is skipped when Reduce Motion is on."] },
  Alert: {
    a11y: ["With `announce` it's read out when it appears: an alert with a polite live region on Android, an announcement on iOS. Use it for messages that appear after an action.", "The icon is hidden; the dismiss button is labelled by `dismissLabel` (\"Dismiss\")."],
  },
  EmptyState: { a11y: ["The title is a header. The icon is hidden from screen readers."] },
  ToastProvider: {
    a11y: ["Toasts are announced without taking focus. A toast with an action says the action is available (\"Build saved. Undo available.\").", "While a screen reader is on, toasts with an action stay until closed, so there's time to reach the button.", "The slide-in is skipped when Reduce Motion is on."],
  },
  TextField: {
    a11y: [field, "A new `error` is announced (iOS announcement, Android polite live region). If your form moves focus to the first invalid field instead, set `announceError={false}` so it isn't read twice.", "The border uses `lineStrong`, which keeps 3:1 contrast."],
  },
  Textarea: { a11y: [field, "With `maxLength`, the limit is in the hint; the visible \"12/200\" count isn't read on every keystroke."] },
  NumberInput: {
    gestures: [["Double-tap − or +", "Changes the value by `step` and reads the new value"]],
    a11y: [field, "The buttons are named after the field (\"Increase Budget\") and are disabled at `min` and `max`.", "The allowed range is read after the hint, unless the hint already states it (\"From $500 to $10,000\"). Typed values are kept within range when the field loses focus."],
  },
  Select: {
    gestures: [["Double-tap the field", "Opens the sheet of options"], ["Double-tap an option", "Chooses it, closes the sheet and returns focus to the field"]],
    a11y: ["A button that reads its label and value (\"Resolution, 1440p\", or \"Not chosen\").", "The options are radios in a radio group, with each option's description as its hint.", overlay],
  },
  DatePicker: {
    gestures: [["Double-tap the field", "Opens the calendar"], ["Swipe right / left", "Moves through the days, each read with its full date"], ["Double-tap a day", "Chooses it and closes the calendar"]],
    a11y: ["The field reads its label and the chosen date, or \"Not chosen\".", "Every day is named with its full date (\"Wednesday, March 4, 2026\"), today says \"Today\", and the month is announced when it changes.", "Day names and dates come from `Intl`, so they follow `locale`."],
  },
  Slider: {
    gestures: [["Swipe up / down", "Increases / decreases the value and reads it, formatted by `formatValue`"]],
    a11y: ["An adjustable control with min, max and the current value. On long ranges each swipe moves about 10% (`accessibilityStep` changes it), so nobody has to swipe 100 times.", "`onChangeEnd` runs after each swipe, the same as when a drag ends."],
  },
  Switch: {
    gestures: [["Double-tap", "Toggles it"]],
    a11y: ["A switch, read as on or off, with `description` as its hint.", row, "Without a visible `label`, `accessibilityLabel` is required.", "The thumb animation is skipped when Reduce Motion is on, and mirrors in right-to-left layouts."],
  },
  Checkbox: {
    gestures: [["Double-tap", "Toggles it"]],
    a11y: ["A checkbox, read as checked, not checked or mixed. `description` and `error` are its hint.", row],
  },
  RadioGroup: {
    gestures: [["Double-tap an option", "Selects it"]],
    a11y: ["A radio group named by `label` (also with `hideLabel`). Each option is a radio that says it's selected and its position (\"2 of 3\").", "`variant=\"card\"` tiles stack when the text size is large.", row],
  },
  Chip: {
    gestures: [["Double-tap", "Selects or unselects it, or removes it with `onRemove`"]],
    a11y: ["`selectionRole=\"checkbox\"` for multi-select filters and `\"radio\"` for a single choice, so the chip says checked or selected. Without it, a pressable chip is a button.", "The remove button is labelled \"Remove …\" (`removeLabel`)."],
  },
  SegmentedControl: {
    gestures: [["Double-tap a segment", "Selects it"]],
    a11y: ["A tab list named by `accessibilityLabel`; each segment is a tab that says it's selected and its position (\"2 of 3\")."],
  },
  Tabs: {
    gestures: [["Double-tap a tab", "Selects it and shows its content"]],
    a11y: ["A tab list named by `accessibilityLabel`; each tab says it's selected and its position (\"tab, 2 of 4\").", "Content of other tabs isn't in the screen reader's path, even with `keepMounted`."],
  },
  Accordion: {
    gestures: [["Double-tap a title", "Opens or closes its section"]],
    a11y: ["Each title is a button that says \"expanded\" or \"collapsed\".", "Closed sections aren't in the screen reader's path. The open and close animation is skipped when Reduce Motion is on."],
  },
  Stepper: {
    gestures: [["Double-tap an earlier step", "Goes back to it, with `onStepPress`"]],
    a11y: ["Read as one phrase, \"Step 2 of 4: Games\", and announced when the step changes.", "`variant=\"dots\"` falls back to the bar when the text size is above 1.3×, so the step name still fits."],
  },
  Dialog: {
    a11y: [overlay, "Use `dismissable={false}` for decisions the user has to make."],
  },
  BottomSheet: {
    gestures: [["Double-tap the handle", "Closes the sheet (it's a \"Close\" button for screen reader users)"]],
    a11y: [overlay, "Sighted users can also drag it down or tap the backdrop.", "The slide is skipped when Reduce Motion is on."],
  },
};
