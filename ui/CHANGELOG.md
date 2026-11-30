# Changelog

All notable changes to `@stylhero/ui` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
While the version is 0.x, a minor release may contain breaking changes; they are
always listed under **Changed** or **Removed**.

New entries are generated with [Changesets](https://changesets.dev) (see
`.changeset/README.md`). Version headings are written without brackets
(`## 0.4.0 - 2026-10-30`) so `changeset version` inserts new releases right below
"Unreleased".

## Unreleased

## 0.8.0 - 2026-11-30

### Added

- Right-to-left support: with `dir="rtl"` on the page or a wrapper, the components mirror for Arabic, Hebrew, Persian or Urdu. The CSS uses logical properties throughout (`margin-inline-start`, `inset-inline-end`, `text-align: start`…); sliding motion (Switch thumb, Drawer, indeterminate Progress, Slide, CountBadge offset) reverses; "next"/"back" arrows flip (Pagination, Breadcrumbs, the calendar, TransferList, TreeView, Link); and ArrowLeft/ArrowRight follow the reading direction in Tabs, the calendar and TreeView. Charts keep left-to-right axes.
- `sh-flip-rtl` class to mirror your own direction icons in RTL. `ChevronLeftIcon` and `ChevronRightIcon` accept SVG props.

### Changed

- In right-to-left pages, Drawer `side` and Toast `position` mean the reading-direction side, so `side="right"` opens on the left. Left-to-right pages are unchanged.

### Fixed

- Calendar: days from the previous and next month (still clickable) now meet 4.5:1 text contrast in light and dark. They were faded to about 2.5:1 in light mode.

## 0.7.0 - 2026-11-29

### Added

- `Combobox` can search a server: pass `loadOptions(query, signal)` instead of `options`. It waits until typing pauses (`debounceMs`, 250 by default), aborts requests that are out of date and ignores their answers, can wait for `minQueryLength` characters, keeps the labels of picked options after the results change, and shows loading and error states (`loadingText`, `loadErrorText`) that screen readers announce. With `loadOptions`, `options` is optional and can hold the already selected option(s) so their labels show before anything loads.
- `DataGrid` can show thousands of rows with `virtualize`: every row is in one scrolling body (`maxHeight`, 480px by default) but only the rows in view are rendered. Sorting, search, select all and CSV export still cover every row. `rowHeight` sets the row height; it is measured from the first row otherwise.
- Component reference docs at https://raiburn.github.io/stylhero/components/: a page per component with a live example and its code, a props table generated from the TypeScript source, the types the props use, and keyboard and screen reader notes. Components that had no JSDoc description now have one, so editors show it on hover too.

### Changed

- `DataGrid` rows carry `aria-rowindex`, so screen readers say which row of the total they are on, with pages or virtualized. Selecting rows is faster on large grids.

## 0.6.0 - 2026-11-29

### Added

- Theming: use Stylhero with your own brand. The new `stylhero-theme` command (`npx stylhero-theme`) has `init`, which writes a starter theme with every color, its light and dark value and what it's for, and `stylhero-theme theme.json -o theme.css`, which writes CSS that overrides only what you changed. It runs Stylhero's own checks first (valid colors; 4.5:1 text and 3:1 control-border contrast in light and dark) and writes nothing if one fails. `--check` only checks, for CI. The live demo has a theme picker with two example themes.
- Stylhero's tokens are importable as `@stylhero/ui/tokens.json`.
- Form library support (react-hook-form and others): `ref` on every form field that didn't take one: `Combobox`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `TimePicker`, `RadioGroup`, `CheckboxGroup`, `ToggleGroup`, `Rating` and `FieldSet`. It points at the element that should receive focus (the text box, the field's button, or the checked/first option), so `setFocus` and "focus the first invalid field on submit" work, including on React 18.
- `onBlur` on `Combobox`, `TimePicker`, the date pickers, `NumberInput` and `ToggleGroup`, for touched/blur validation.
- `CheckboxGroup` takes `name` and submits each checked value in native forms.
- README: sections on forms (which fields use `register` and which use `Controller`) and on theming.

### Changed

- A single-value `Combobox` with `name` now submits the option's value in native forms. It used to submit the visible label.
- `AppBar` on phones (640px and narrower): the links move to their own full-width row below the logo and actions, and the bar grows from 64px to fit it. Wider screens are unchanged.

### Fixed

- `AppBar` links on phones were cut off with no sign they could scroll.

## 0.5.0 - 2026-11-28

First release published to npm.

### Added

- Components that render their own element now accept that element's HTML attributes (`id`, `style`, `data-*`, `aria-*`, event handlers…) and pass them to it: Accordion, AppBar, Avatar, AvatarGroup, Backdrop, BottomNav, the charts (BarChart, LineChart, ScatterChart, PieChart, Sparkline, Gauge), Chip, CountBadge, DataGrid, Dialog, Divider, Drawer, EmptyState, FieldSet (and RadioGroup/CheckboxGroup), ImageList, ListItem, MobileStepper, Modal, Pagination, Progress, ProgressCircle, Rating, SideNav, Skeleton, SpeedDial, Spinner, Stat, Stepper, TableOfContents, Tabs, Timeline, TransferList and TreeView. Your `style` is merged with the component's own, and your `onClick`/`onCancel`/`onKeyDown`/`onMouseLeave` run alongside the internal handlers. Before, these attributes were rejected by TypeScript and dropped at runtime.
- New `ChoiceCard`: a radio or checkbox drawn as a selectable card.
- `Button` takes `href` and renders a link styled as a button, through `LinkProvider`. `http(s)` links open in a new tab.
- `Badge` has a `warning` tone.
- `Card` takes `titleAs` to set the title's heading level (default `h3`).
- `ToastProvider` takes `position`, and `toast()` shows a toast from outside components (fetch helpers, event handlers in non-React code).
- New `line-strong` color token for control borders, at least 3:1 against every surface in both themes (WCAG 1.4.11). `line` stays for dividers. The token build now checks these pairs.
- Tailwind v3 support: `@stylhero/ui/tailwind-preset` (generated from `tokens.json`), with setup docs. `@stylhero/ui/styles/*` is exported too.

### Changed

- Text inputs, selects and slider tracks use `line-strong` for their borders, so they're more visible than before.
- `IconButton` with an internal `href` goes through `LinkProvider` (client-side navigation) instead of rendering a plain `<a>`.

### Fixed

- `Calendar`, `DatePicker` and `DateRangePicker`: keyboard focus no longer gets lost when an arrow key or PageUp/PageDown moves to another month or onto a disabled day. Keyboard moves now skip disabled days, and the calendar opens on the nearest enabled day when today is disabled.
- `LinkProvider` accepts any component (`ElementType`), so `next/link` typechecks with `@types/react` 18.

## 0.4.0 - 2026-10-30

### Added

- `TableOfContents`, `SkipLink` and `Spotlight` components.
- Icons exported from the package: `ArrowUpRight`, `ArrowLeft`, `Mail`, `GitHub`, `LinkedIn` (alongside the existing ones).
- `Link`: `tone="ink"`, `external` and `stretched` props.
- `Card`: `variant="ghost"`.
- `IconButton`: `href` (renders a link) and `size="lg"` (44px).
- `Stat`: `valueFirst` prop.
- `Text`: `lead` and `strong` variants.
- `Avatar`: `size="xl"` and custom image children.

### Changed

- **Breaking:** `components.css` is now wrapped in `@layer components` and `base.css` in `@layer base`. Tailwind utilities and unlayered app CSS now override Stylhero styles. If you relied on Stylhero winning over your own rules, raise the specificity or move those rules into a layer.
- **Breaking:** `Paper` no longer sets `padding: 0` by default. When the `padding` prop is unset, no inline padding is applied, so padding from your own classes takes effect.

## 0.3.0 - 2026-10-29

Full Material UI coverage (Material UI, MUI Lab and the free MUI X packages).

### Added

- `DataGrid`.
- Charts: `BarChart`, `LineChart`, `ScatterChart`, `PieChart`, `Sparkline`, `Gauge`, with new `chart-1` to `chart-8` color tokens.
- Date and time: `Calendar`, `DatePicker`, `DateRangePicker`, `TimePicker`, `DateTimePicker`.
- `TreeView`, `Timeline`, `TransferList`, `NumberInput`.
- Form grouping: `FieldSet`, `RadioGroup`, `CheckboxGroup`.
- `Fab`, `SpeedDial`, `BottomNav`, `MobileStepper`.
- `CountBadge`, `AvatarGroup`.
- `Snackbar`, `Backdrop`, `Modal`.
- Layout: `Paper`, `Box`, `ImageList`, `Masonry`.
- Transitions: `Transition`, `Fade`, `Grow`, `Zoom`, `Slide`, `Collapse`.
- Utilities: `Portal`, `NoSsr`, `ClickAwayListener`, `useMediaQuery`.
- `base.css`: optional page defaults (body background, font, focus ring), like MUI's CssBaseline.
- New props on existing components:
  - `Button`: `loading`, `size="lg"`, `fullWidth`.
  - `Input`: `start` and `end` adornments.
  - `Textarea`: `autoResize`.
  - `Checkbox`: `indeterminate`.
  - `Card`: `subtitle`, `action`, `media`, `footer`, `outlined`.
  - `Alert`: `action`, `onClose`, `variant`.
  - `Tabs`: `vertical`, `pills`, disabled tabs.
  - `Combobox`: `multiple`.
  - `List`: extended item options.

## 0.2.0 - 2026-10-29

### Added

- Layout and type: `Stack`, `Grid`, `Container`, `Divider`, `Text`, `Link`, `LinkProvider` (plug in `next/link` or any router link).
- Inputs: `IconButton`, `ButtonGroup`, `ToggleGroup`, `Chip`, `Slider`, `Rating`, `Combobox`.
- Overlays: `Tooltip`, `Popover`, `Menu`, `Drawer`.
- Navigation: `AppBar`, `SideNav`, `Breadcrumbs`, `Pagination`, `Stepper`.
- Display: `Accordion`, `List`, `Stat`, `Skeleton`, `Progress`.
- Playground page with every component, plus automated browser tests (`npm test`).

### Changed

- `@floating-ui/react` added as the package's only runtime dependency (used for positioning tooltips, popovers and menus).

## 0.1.0 - 2026-10-28

First release.

### Added

- Ocean palette design tokens in `tokens.json`, built into `tokens.css` and a Tailwind v4 theme by `scripts/build-tokens.mjs`, with a WCAG contrast check.
- Fonts: Plus Jakarta Sans (text and display) and JetBrains Mono (code).
- Core components: `Button`, `Badge`, `Card`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `Alert`, `Spinner`, `Avatar`, `Table`, `Tabs`, `Dialog`, `Toast`, `EmptyState`.
