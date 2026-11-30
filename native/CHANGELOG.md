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
