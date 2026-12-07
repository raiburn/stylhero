# Changelog

All notable changes to `@stylhero/native` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
While the version is 0.x, a minor release may contain breaking changes; they are
always listed under **Changed** or **Removed**.

New entries are generated with [Changesets](https://changesets.dev) (see
`.changeset/README.md`). Version headings are written without brackets
(`## 0.1.0 - 2026-11-27`) so `changeset version` inserts new releases right below
"Unreleased".

## Unreleased

## 0.6.3 - 2026-12-06

### Fixed

- `NumberInput` no longer reads the range twice when its `hint` (or `error`) already states it, e.g. "From $500 to $10,000" with `min={500}` and `max={10000}`. A hint about something else still gets the range after it.

## 0.6.2 - 2026-12-02

### Added

- `NumberInput` `precision`: decimals kept when rounding, separate from `step`, so `step={1} precision={1}` moves by whole numbers but keeps a typed 2.5. Trailing zeros past the step's decimals aren't shown ("5", not "5.0"). Default unchanged (the step's decimals).

## 0.6.1 - 2026-12-02

### Fixed

- `NumberInput` takes a `ref` to its text input, so a form can focus it when it's invalid, and `announceError` like `TextField`, so the error isn't read twice when it does (found moving BuildMyRig's budget field to it).

## 0.6.0 - 2026-12-02

### Added

Navigation:

- `Tabs`: a tab bar with an underline on the selected tab and its content below (or the bar alone). Tabs say their position ("tab, 2 of 4"); with more than three tabs the bar scrolls and keeps the selected tab in view. `keepMounted` keeps hidden panels' state, out of screen readers' reach.
- `Accordion`: sections that open under their title, one at a time or `multiple`, controlled (`expanded`) or not (`defaultExpanded`). Title rows are buttons with expanded state; closed content isn't rendered. Animates with `LayoutAnimation`, skipped under Reduce Motion.
- `Stepper`: position in a multi-step flow. `"bar"` reads "Step 2 of 4: Games" as one progress element over a segmented bar, with an optional "Back to …" button; `"dots"` shows numbered circles with names (completed steps can be buttons), and switches to the bar at large text sizes. The step is announced when it changes; `formatPosition` translates it.

## 0.5.0 - 2026-12-01

### Added

- `DatePicker`: a field that opens a month calendar in a bottom sheet, with no extra dependency (works in Expo Go). Every day is a button named with its full date ("Tuesday, December 1, 2026"); today is marked and says "Today"; the month heading is announced when it changes. `min`, `max` and `isDateDisabled` (e.g. weekends) disable days; `locale`, `weekStartsOn` and `formatDate` adapt it. Choosing a day closes the sheet and puts screen reader focus back on the field. Month arrows are mirrored in right-to-left layouts.

## 0.4.0 - 2026-12-01

### Added

Form inputs:

- `Select`: a field that opens a bottom sheet of radio options (with descriptions and disabled options). Choosing one closes the sheet and puts screen reader focus back on the field, which reads the new value.
- `NumberInput`: number field with − and + buttons, `min`/`max`/`step`, `prefix`/`suffix` units. Typing is free and the value is kept in range when the field loses focus; each step is announced, and the range is part of the hint.
- `Slider`: drag to pick a value; screen reader users swipe up/down (the "adjustable" role) and hear the `formatValue` text. Swipes move by `step`, or by about a tenth of a long range (`accessibilityStep` to change it). `onChangeEnd` fires once per drag. Mirrored in right-to-left layouts.
- `Textarea`: multi-line `TextField` with `rows` and a "12/200" count when `maxLength` is set; the limit is read in the hint.
- `TextField` `counter` (text at the end of the hint row) and `inputStyle`.

### Fixed

- `BottomSheet` disappeared when it was reopened before its close animation ended (or opened within 200ms of appearing closed): the stopped slide-out still unmounted it.

## 0.3.0 - 2026-11-30

### Added

Gaps found while moving BuildMyRig's mobile app onto Stylhero:

- `Spinner` `showLabel`: shows the label next to the spinner (both read as one element), for "Loading your builds…" states.
- `Chip` `selectionRole`: `"checkbox"` for chips where several can be picked, `"radio"` for single-choice chips, announced with their checked state instead of as a selected button.
- `RadioGroup` `variant="card"`: tiles side by side that stack when the text size is large, with a 3:1 `lineStrong` border; `hideLabel` when a heading already names the group.

## 0.2.0 - 2026-11-30

### Added

15 components for the screens every app needs. All of them have screen reader roles and states, 44pt touch targets, font scaling, Reduce Motion and right-to-left support.

- Feedback: `Spinner`, `ProgressBar` (determinate and indeterminate), `Skeleton`, `Alert`, `EmptyState`, `ToastProvider` + `useToast()`
- Inputs: `Switch`, `Checkbox` (with "mixed"), `RadioGroup`, `Chip` (filter, removable or plain tag), `SegmentedControl`
- Display: `Avatar` (photo with an initials fallback), `Divider`
- Overlays: `Dialog`, `BottomSheet` (drag down to close)
- Hooks: `useReducedMotion()`, `useScreenReader()`

## 0.1.0 - 2026-11-27

First release.

### Added

- `ThemeProvider` and `useTheme`: a typed theme generated from the same `tokens.json` as `@stylhero/ui` (colors in light and dark, type, spacing, radii, shadows). `colorScheme` is `"system"` (default), `"light"` or `"dark"`, and an optional `fonts` resolver maps token families and weights to loaded font names.
- Components: `Text` (token variants and tones), `Stack`, `Button` (`primary`, `secondary`, `ghost`, `danger`; `sm`/`md`/`lg`; `loading`, `icon`, `fullWidth`, `numberOfLines`), `IconButton`, `Badge`, `Card` (title, subtitle, action, footer, `elevated`/`outlined`, pressable), `TextField` (label, hint, error, leading/trailing slots, `announceError`) and `ListItem`.
- Accessibility built in: 44×44pt touch targets, roles and states for screen readers, headings marked as headers, font scaling with wrapping button labels, labelled form fields whose errors are announced, and the `lineStrong` border token (3:1 contrast) on inputs.
