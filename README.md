# Stylhero style library

[![npm](https://img.shields.io/npm/v/@stylhero/ui?label=%40stylhero%2Fui)](https://www.npmjs.com/package/@stylhero/ui) [![CI](https://github.com/raiburn/stylhero/actions/workflows/ci.yml/badge.svg)](https://github.com/raiburn/stylhero/actions/workflows/ci.yml) [![license](https://img.shields.io/github/license/raiburn/stylhero)](LICENSE)

**[Live demo](https://raiburn.github.io/stylhero/)**: every `@stylhero/ui` component on one page, running in your browser.

**[Component docs](https://raiburn.github.io/stylhero/components/)**: a page per component with a live example and its code, the props (generated from the TypeScript source), and keyboard and screen reader notes.

**[React Native docs](https://raiburn.github.io/stylhero/native/)**: the same for every `@stylhero/native` component, with an example, its props, and how VoiceOver and TalkBack read it.

One set of styles, used in two places:

| Folder | What it is |
| --- | --- |
| `tokens.json` | **Source of truth**: colors (light + dark), fonts, type sizes, spacing, radii, shadow. |
| `ui/` | `@stylhero/ui`, an npm package for Next.js: `tokens.css`, `components.css`, `tailwind.css`, an optional `base.css` and 80+ React components covering Material UI, MUI Lab and the free MUI X packages (list below). |
| `ui/playground/` | Every component on one page, plus an automated test that clicks through them. |
| `native/` | `@stylhero/native`, the React Native / Expo package: a typed theme generated from `tokens.json`, `ThemeProvider` with light/dark, and accessible core components. See [native/README.md](native/README.md). |
| `claude-design-system/` | The same system as a Claude design system: https://claude.ai/artifact/KfcuDkGt29XNKmJTEtEamb |
| `brand/logo/` | Wordmark (light + reverse) and app icon, as outlined SVGs. Also shipped in the package as `@stylhero/ui/logo/*`. |

**Look:** Ocean palette (navy `#173a7a`, sky `#3ba3e6`, lemon `#f5d23d`) · Plus Jakarta Sans · Lucide icons.

## Use it in a Next.js app

1. Install it:
   ```bash
   npm install @stylhero/ui
   ```
   Requires React 18 or newer.
2. In `app/globals.css`:
   ```css
   /* with Tailwind v4 */
   @import "tailwindcss";
   @import "@stylhero/ui/tailwind.css";
   @import "@stylhero/ui/components.css";

   /* without Tailwind */
   @import "@stylhero/ui/tokens.css";
   @import "@stylhero/ui/components.css";

   /* optional page defaults (MUI's CssBaseline): body background, font, focus ring */
   @import "@stylhero/ui/base.css";
   ```
3. Load the fonts in `app/layout.tsx`:
   ```tsx
   import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
   const sans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--next-font-sans" });
   const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--next-font-mono" });

   <html className={`${sans.variable} ${mono.variable}`}>
   ```
4. Use it:
   ```tsx
   import { Button, Card, Badge, Input } from "@stylhero/ui";

   <Card title="Free coffee">
     <Badge tone="accent">Reward ready</Badge>
     <Button>Add stamp</Button>
   </Card>
   ```
   With Tailwind you also get `bg-primary`, `text-ink`, `text-ink-muted`, `border-line`, `bg-surface-raised`, `font-display`, `shadow-card`, and so on.
5. Recommended: in `next.config.ts`, let Next.js load only the components you import:
   ```ts
   const nextConfig: NextConfig = { experimental: { optimizePackageImports: ["@stylhero/ui"] } };
   ```
   Without it, every interactive component is sent to the browser as soon as one server component imports from `@stylhero/ui`. In the portfolio this took the home page from 156 kB to 113 kB of first-load JS.

### Server components
The package is built as one file per component, and only interactive components are marked `"use client"`. Presentational components render as React Server Components and send no JavaScript to the browser:
- Text, Stack, Container, Grid, Divider, Paper, Box, ImageList, Masonry
- Card, Badge, CountBadge, Avatar, Alert, Chip, Button, IconButton, ButtonGroup, EmptyState, Spinner, Skeleton, Progress, Stat, Timeline, Stepper, Table, Accordion, SkipLink
- Input, Select, Switch and all icons

Passing an event handler such as `onClick` or `onClose` still needs a `"use client"` file, as with any React component. Everything else is a client component: Link, AppBar, SideNav, Breadcrumbs, List, Menu, Tabs, Dialog, Drawer, Toast, Tooltip, Popover, Combobox, the date pickers, charts and DataGrid. They still work when imported from a server component.

### Icons (Lucide)
```bash
npm install lucide-react
```
```tsx
import { Plus } from "lucide-react";
<Button><Plus />Add stamp</Button>          {/* auto-sized to 18px in buttons */}
<Plus className="sh-icon" />                 {/* 20px, 1.75 stroke elsewhere */}
```

### Logo
Copy `node_modules/@stylhero/ui/logo/*.svg` (or `brand/logo/`) into your app's `public/` folder:
```tsx
<img src="/stylhero-wordmark.svg" alt="stylhero" height={32} />          {/* light backgrounds */}
<img src="/stylhero-wordmark-reverse.svg" alt="stylhero" height={32} />  {/* navy/dark backgrounds */}
```
Use `stylhero-mark.svg` as the favicon (`app/icon.svg` in Next.js).

Dark mode follows the OS. Force a theme with `<html data-theme="dark">` or `data-theme="light"`.

### Components

| Group | Components | MUI equivalent |
| --- | --- | --- |
| Layout | Container, Stack, Grid, Box, Paper, Divider, ImageList, Masonry | Container, Stack, Grid, Box, Paper, Divider, ImageList, Lab Masonry |
| Type | Text, Link | Typography, Link |
| Actions | Button (`loading`, `size="lg"`, `fullWidth`), IconButton, ButtonGroup, Fab, SpeedDial | Button, LoadingButton, IconButton, ButtonGroup, Fab, SpeedDial |
| Forms | Input (`start`/`end` adornments), Textarea (`autoResize`), Select, Combobox (`multiple`, `loadOptions`), NumberInput, Checkbox (`indeterminate`), Radio, RadioGroup, CheckboxGroup, FieldSet, Switch, Slider, Rating, ToggleGroup, Chip, TransferList | TextField, InputAdornment, TextareaAutosize, Select, Autocomplete, NumberInput, Checkbox, Radio, RadioGroup, FormGroup/FormControl, Switch, Slider, Rating, ToggleButtonGroup, Chip, Transfer List |
| Dates | Calendar, DatePicker, DateRangePicker, TimePicker, DateTimePicker | MUI X DateCalendar, DatePicker, DateRangePicker (Pro), TimePicker, DateTimePicker |
| Overlays | Dialog, Drawer, Modal, Backdrop, Popover, Menu, Tooltip, Toast (`useToast`), Snackbar | Dialog, Drawer, Modal, Backdrop, Popover/Popper, Menu, Tooltip, Snackbar |
| Navigation | AppBar, SideNav, BottomNav, Tabs (`vertical`, `pills`), Breadcrumbs, Pagination, Stepper (clickable, error), MobileStepper | AppBar, Drawer nav, BottomNavigation, Tabs, Breadcrumbs, Pagination, Stepper, MobileStepper |
| Data display | Card (`media`, `action`, `footer`), Badge, CountBadge, Avatar, AvatarGroup, Table, DataGrid, List (`subheader`, `selected`), ListItem, TreeView, Timeline, Stat, Accordion, EmptyState | Card, Chip, Badge, Avatar, AvatarGroup, Table, MUI X DataGrid, List, MUI X TreeView, Lab Timeline, Accordion |
| Charts | BarChart (grouped or `stacked`), LineChart (`area`, `curved`), ScatterChart, PieChart (donut), Sparkline, Gauge | MUI X Charts |
| Feedback | Alert (`onClose`, `action`, `outlined`/`filled`), Spinner, Progress, ProgressCircle, Skeleton | Alert, CircularProgress, LinearProgress, Skeleton |
| Motion & utilities | Transition, Fade, Grow, Zoom, Slide, Collapse, Portal, NoSsr, ClickAwayListener, `useClickAway`, `useMediaQuery`, `base.css` | Transitions, Portal, NoSsr, ClickAwayListener, useMediaQuery, CssBaseline |

Components that render their own element also take that element's HTML attributes (`id`, `style`, `data-*`, `aria-*`, event handlers…) and put them on it, as `<Button>` does. Your `className` and `style` are added to the component's own, and handlers it uses internally (like Dialog's backdrop click) run alongside yours. Two kinds don't:
- Tooltip, Popover, Menu and the transitions wrap the element you pass them, so put attributes on that element.
- Combobox, NumberInput and the date and time pickers take `id`, `name`, `disabled` and `className`, which go to the form control and field.

Left out on purpose:
- `sx`, `styled()` and theme objects. Use `tokens.json`, Tailwind or the `sh-` classes instead.
- Material Icons. Use Lucide instead.
- DataGrid features that MUI X only sells in its paid Pro and Premium plans: row grouping, column pinning and Excel export.

**DataGrid** can:
- sort (click a header; click again to reverse)
- search every visible column
- select rows with checkboxes
- paginate
- hide columns
- export the filtered rows to CSV
- show thousands of rows with `virtualize`: every row in one scrolling body, but only the rows in view are rendered

```tsx
<DataGrid
  rows={customers}
  columns={[
    { field: "name", header: "Name" },
    { field: "stamps", header: "Stamps", numeric: true },
    { field: "spent", header: "Spent", numeric: true, format: (v) => `$${v}` },
    { field: "status", header: "Status", render: (r) => <Badge>{r.status}</Badge> },
  ]}
  search checkboxSelection columnsButton exportFileName="customers"
/>

<DataGrid rows={tenThousandOrders} columns={columns} virtualize maxHeight={480} />
```

**Combobox** searches a fixed `options` list, or your server with `loadOptions`. It waits until typing pauses, aborts requests that are out of date, and shows loading and error states (announced to screen readers too):

```tsx
<Combobox
  label="City"
  loadOptions={async (query, signal) => {
    const res = await fetch(`/api/cities?q=${encodeURIComponent(query)}`, { signal });
    return res.json(); // [{ value: "hmo", label: "Hermosillo" }, …]
  }}
  minQueryLength={2}
  value={city}
  onValueChange={setCity}
/>
```

**Dates** use plain `Date` objects (no date library) and `Intl` for month and day names. For Spanish with Monday first, pass `locale="es-MX"` and `weekStartsOn={1}`. To block days (e.g. closed on Sundays), use `isDateDisabled`.

**Charts** use the `chart-1` … `chart-8` colors from `tokens.json`, in that order.
- The colors were checked for color-blind separation in both themes.
- Every chart has hover tooltips and a "Show as table" button.
- Charts with 2 or more series also show a legend.
- Use 8 series at most; PieChart folds extra slices into "Other".
- Keep ScatterChart to 3 series.

Menu, Popover, Tooltip and Combobox use [floating-ui](https://floating-ui.com) (installed automatically) for positioning and keyboard support. Dialog, Drawer and Accordion use native `<dialog>` and `<details>`.

### Links with next/link
AppBar, SideNav, Breadcrumbs, List, Menu and Link render plain `<a>` tags by default. To use Next.js client-side navigation, wrap your app once:
```tsx
// app/providers.tsx
"use client";
import NextLink from "next/link";
import { LinkProvider, ToastProvider } from "@stylhero/ui";
export function Providers({ children }: { children: React.ReactNode }) {
  return <LinkProvider component={NextLink}><ToastProvider>{children}</ToastProvider></LinkProvider>;
}
```
Then use `<Providers>{children}</Providers>` in `app/layout.tsx`.

### Forms (react-hook-form, native forms)

Every form field takes a `ref` and puts it on the element that should receive focus, so form libraries can focus a field and move focus to the first invalid one on submit.

| Field | With react-hook-form | `ref` points at |
| --- | --- | --- |
| Input, Textarea, Select, Checkbox, Radio, Switch | `{...register("name")}` | the native control |
| Combobox, TimePicker | `Controller` | the text box |
| DatePicker, DateRangePicker, DateTimePicker | `Controller` | the field's button |
| NumberInput, Slider | `Controller` | the native input |
| RadioGroup, Rating | `Controller` | the checked option, else the first enabled one |
| CheckboxGroup, ToggleGroup | `Controller` | the first option that can take focus |

Fields with a value of their own (a `Date`, a number, an array) use `value` / `onValueChange`, so wire them with `Controller` and pass `field.ref` and `field.onBlur` too:

```tsx
import { Controller, useForm } from "react-hook-form";
import { Button, Combobox, DatePicker, Input } from "@stylhero/ui";

const { register, control, handleSubmit, formState: { errors } } = useForm();

<form onSubmit={handleSubmit(save)}>
  <Input label="Email" error={errors.email?.message} {...register("email", { required: "Required" })} />
  <Controller name="city" control={control} rules={{ required: "Required" }} render={({ field, fieldState }) => (
    <Combobox ref={field.ref} name={field.name} value={field.value ?? null} onValueChange={field.onChange} onBlur={field.onBlur}
      label="City" options={cities} error={fieldState.error?.message} />
  )} />
  <Controller name="visit" control={control} render={({ field }) => (
    <DatePicker ref={field.ref} value={field.value ?? null} onValueChange={field.onChange} onBlur={field.onBlur} label="Visit date" />
  )} />
  <Button type="submit">Save</Button>
</form>
```

React Hook Form focuses the first invalid field in the order fields registered, and `register` fields register before `Controller` fields render, so on a mixed form the `register` fields are checked first.

Without a form library, give fields a `name` and read them with `FormData` or a server action. Combobox submits the option's **value** (not its label), multiple values as repeated fields; the date pickers submit `YYYY-MM-DD`; CheckboxGroup submits each checked value.

The playground's "Forms with react-hook-form" section wires up every field this way, and `npm test` checks focus, validation, blur and values against it.

### Right-to-left languages

Set `dir="rtl"` on `<html>` (or any wrapper) for Arabic, Hebrew, Persian or Urdu, and the components mirror:
- The layout uses logical CSS properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`…), so sides, toolbars, chips, drawers and badges swap over.
- Sliding things move the other way: the switch thumb, drawers, the indeterminate progress bar and the Slide transition.
- "Next" and "back" arrows (Pagination, Breadcrumbs, the calendar, TransferList, TreeView, Link) point the other way.
- Arrow keys follow the reading direction: in Tabs, the calendar and TreeView, ArrowLeft moves forward.
- Charts keep their axes left to right.

Drawer's `side` and Toast's `position` mirror too: `side="right"` opens on the left in a right-to-left page. To flip your own arrow icon, give it the `sh-flip-rtl` class. `npm test` checks that no physical left/right CSS creeps back in.

### Your own brand (theming)

Stylhero's colors, fonts, radii, spacing and shadows are CSS variables, so a theme is a small CSS file that overrides them. `stylhero-theme` writes that file from a JSON theme and runs the same checks as Stylhero's own palette first: every color must be valid, and every text and background pair must keep **4.5:1** contrast (control borders **3:1**) in light **and** dark. If anything fails, it says which pair and writes nothing.

1. Start from Stylhero's values (every color, with what it's for):
   ```bash
   npx stylhero-theme init            # writes stylhero-theme.json
   ```
2. Change what you need. Remove the rest, or leave it: values that match the defaults aren't written out. A plain string applies to both themes.
   ```json
   {
     "colors": {
       "primary": { "light": "#6d28d9", "dark": "#a78bfa" },
       "primary-hover": { "light": "#5b21b6", "dark": "#c4b5fd" },
       "on-primary": { "dark": "#1e1035" }
     },
     "fonts": { "sans": "\"Inter\", system-ui, sans-serif" },
     "radius": { "radius-md": "6px" }
   }
   ```
3. Generate the CSS and load it **after** Stylhero's:
   ```bash
   npx stylhero-theme stylhero-theme.json -o app/stylhero-theme.css
   ```
   ```css
   @import "tailwindcss";
   @import "@stylhero/ui/tailwind.css";
   @import "@stylhero/ui/components.css";
   @import "./stylhero-theme.css";
   ```

The components, the Tailwind v4 classes and the Tailwind v3 preset all read the variables, so `bg-primary` follows your theme too. Fonts keep the `next/font` hook: load yours with `variable: "--next-font-sans"` and the theme picks it up. In CI, `npx stylhero-theme stylhero-theme.json --check` fails the build if a color change breaks contrast. Stylhero's own values are in `@stylhero/ui/tokens.json`.

The [live demo](https://raiburn.github.io/stylhero/) has a theme picker with two themes made this way (`ui/playground/themes/`).

## Playground and tests

In `ui/`:
```bash
npm run playground   # builds and opens a page with every component (light/dark follows your OS)
npm run site         # builds the public site into ui/site/: the demo and a page per component
npm test             # checks the theme tool and the docs, then opens the playground in headless Chrome and checks 110 behaviors (menus, keyboard, dialogs, combobox, date pickers, data grid, tree view, charts, right-to-left...), then loads every component page; axe scans the playground and every page for accessibility problems in light and dark
npm run size         # bundle size of typical imports (minified + gzip) against the limits in size-budget.json
```
`npm test` saves screenshots to `ui/playground/screenshots/`. Run it after changing components.

GitHub Actions (`.github/workflows/ci.yml`) runs the typecheck, build and these tests against both React 18 and React 19 on every push to `main` and every pull request. It also fails if `ui/styles/` or `claude-design-system/` differ from what `npm run build` generates, so run `npm run build` and commit the result after editing `tokens.json`. Screenshots are attached to each run.

## Use it with Claude

Tell Claude: *"use my Stylhero design system"* (or paste the link above). Claude reads its README and tokens before making pages, slides or designs.

## Changing styles

`tokens.json` is the only file you edit for colors, fonts, spacing, radii and shadows.

1. Edit `tokens.json`.
2. In `ui/`, run:
   ```bash
   npm run tokens        # once
   npm run tokens:watch  # or: regenerate on every save
   ```
   This regenerates `ui/styles/tokens.css` and `ui/styles/tailwind.css` (don't edit those by hand), copies `tokens.json` into `claude-design-system/`, and **checks contrast**: if a text color drops below 4.5:1 on its background in either theme, it stops and tells you which pair failed. `npm run build` runs it automatically.
3. For component changes, edit `ui/styles/components.css`.
4. Ask Claude to "sync Stylhero to the design system" to republish the Claude version.

Adding a color: add it to `color.tokens` with a light and dark value. It becomes `var(--name)` in CSS and `bg-name` / `text-name` in Tailwind automatically. If it's a text/background pair, add it to `PAIRS` in `ui/scripts/build-tokens.mjs` so contrast is checked.

## Versioning

Both packages follow [semantic versioning](https://semver.org). Every release is listed in [`ui/CHANGELOG.md`](ui/CHANGELOG.md) and [`native/CHANGELOG.md`](native/CHANGELOG.md).

While the package is in **0.x**, a minor version (0.5 → 0.6) may contain breaking changes. They are always listed in the changelog under **Changed** or **Removed**, so read those sections before upgrading. Patch versions (0.5.0 → 0.5.1) are always safe. Pin with `~0.5.0` if you want to accept only patches.

Releases are managed with [Changesets](https://changesets.dev). When your change should show up in the next release, run this in the package you changed (`ui/` or `native/`) and commit the file it creates along with your change:

```bash
cd ui
npm run changeset      # pick patch/minor, write a one-line summary for users
```

To cut a release (in the package's folder): `npx changeset status` shows what is pending, and `npm run version-packages` bumps `package.json` and writes the entries into `CHANGELOG.md`. Tidy the new entry into Added / Changed / Fixed / Removed and merge it to `main` in a pull request. GitHub Actions then publishes it to npm with provenance, tags it and creates a GitHub release. Details are in [`PUBLISHING.md`](PUBLISHING.md).

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers setup, the checks to run and how releases work. Report security problems privately, as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Oscar Ruíz. Includes icons from [Lucide](https://lucide.dev) (ISC); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
