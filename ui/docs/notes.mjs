// Keyboard and screen reader notes for the component pages. Written by hand,
// from the components' key handlers and roles; the browser tests in
// playground/test.mjs check the keyboard behavior described here.
// `keyboard`: [keys, what they do]. `a11y`: short notes for screen reader users and authors.

const fieldA11y = "The label, hint and error are linked to the control (`aria-describedby`), and `error` sets `aria-invalid`.";
const dialogA11y = "Built on the native `<dialog>` opened with `showModal()`: the browser traps focus, makes the page behind it inert and returns focus to the opener on close.";
const popupKeys = [["Esc", "Closes it and returns focus to the trigger"]];
const pickerKeys = [
  ["Enter / Space", "Opens the calendar on the field's button"],
  ["Arrow keys", "Move one day (left/right) or one week (up/down). Disabled days are skipped"],
  ["Home / End", "First / last day of the week"],
  ["PageUp / PageDown", "Previous / next month; with Shift, previous / next year"],
  ["Enter / Space", "Picks the focused day"],
  ["Esc", "Closes the calendar and returns focus to the field"],
];

export const notes = {
  Button: {
    keyboard: [["Enter / Space", "Activates it (a native `<button>`); with `href`, Enter follows the link"]],
    a11y: ["`loading` sets `aria-busy` and disables the button, keeping its width.", "With `href` it's a real link, so screen readers announce it as a link."],
  },
  IconButton: {
    keyboard: [["Enter / Space", "Activates it"]],
    a11y: ["`label` is required and becomes the accessible name (`aria-label`), since the button has no visible text."],
  },
  Input: { a11y: [fieldA11y] },
  Textarea: { a11y: [fieldA11y] },
  Select: { keyboard: [["Arrow keys", "Change the option (native `<select>`)"]], a11y: [fieldA11y] },
  Checkbox: { keyboard: [["Space", "Toggles it"]], a11y: ["A native checkbox inside its `<label>`. `indeterminate` is announced as \"mixed\"."] },
  Radio: { keyboard: [["Arrow keys", "Move to and select the next radio with the same `name`"]], a11y: ["A native radio inside its `<label>`."] },
  Switch: { keyboard: [["Space", "Toggles it"]], a11y: ["A native checkbox with `role=\"switch\"`, announced as on / off."] },
  ChoiceCard: { keyboard: [["Space / Arrow keys", "Same as a native checkbox or radio"]], a11y: ["The whole card is the label of a native input, so it's announced and toggled like one."] },
  FieldSet: { a11y: ["A native `<fieldset>` with a `<legend>`: screen readers announce the legend when focus enters the group."] },
  RadioGroup: {
    keyboard: [["Tab", "Moves into the group, to the checked option"], ["Arrow keys", "Move to and select the next option"]],
    a11y: ["Native radios in a `<fieldset>`. `ref` points at the checked option, else the first enabled one."],
  },
  CheckboxGroup: {
    keyboard: [["Tab", "Moves between the checkboxes"], ["Space", "Toggles the focused one"]],
    a11y: ["`selectAll` adds a checkbox that's announced as \"mixed\" when some options are checked."],
  },
  ToggleGroup: {
    keyboard: [["Tab", "Moves between the buttons"], ["Enter / Space", "Toggles the focused button"]],
    a11y: ["A `role=\"group\"` of buttons with `aria-pressed`. Give it a `label`."],
  },
  Chip: {
    keyboard: [["Enter / Space", "Activates a clickable chip, or its remove button"]],
    a11y: ["A clickable chip is a button with `aria-pressed` for `selected`; the remove button is labelled \"Remove …\"."],
  },
  Slider: { keyboard: [["Arrow keys", "Change the value by one step"], ["Home / End", "Minimum / maximum"], ["PageUp / PageDown", "Bigger steps"]], a11y: ["A native `<input type=\"range\">` with its label.", fieldA11y] },
  Rating: {
    keyboard: [["Arrow keys", "Change the rating (native radios)"]],
    a11y: ["Native radios in a `role=\"radiogroup\"`, each labelled \"3 stars\" and so on. `readOnly` renders an image labelled \"3 out of 5\" instead."],
  },
  Combobox: {
    keyboard: [
      ["Typing", "Filters the options"],
      ["ArrowDown / ArrowUp", "Open the list and move through the options"],
      ["Enter", "Picks the highlighted option"],
      ["Esc", "Closes the list"],
      ["Backspace", "With `multiple` and an empty text box, removes the last chip"],
    ],
    a11y: [
      "Follows the ARIA combobox pattern: the text box has `aria-autocomplete=\"list\"`, and the highlighted option is announced while focus stays in the text box.",
      "With `loadOptions`, a status message announces \"Loading…\", the number of options found, or the error; the list has `aria-busy` while it loads.",
      fieldA11y,
    ],
  },
  NumberInput: {
    keyboard: [["ArrowUp / ArrowDown", "Add / subtract `step`"], ["Enter", "Commits what you typed (also on blur)"]],
    a11y: ["The text box has `role=\"spinbutton\"` with `aria-valuenow`, `-min` and `-max`. The + and − buttons (\"Increase\", \"Decrease\") are for pointer users and stay out of the Tab order: the arrow keys do the same."],
  },
  TransferList: { keyboard: [["Space", "Checks an item"], ["Tab", "Moves to the buttons that move checked items across"]], a11y: ["Each list and button is labelled, e.g. \"Move selected right\"."] },
  Fab: { keyboard: [["Enter / Space", "Activates it"]], a11y: ["`label` is required: it's the accessible name, and the visible text when `extended`."] },
  SpeedDial: {
    keyboard: [["Enter / Space", "Opens the actions"], ["Tab", "Moves through the actions"], ["Esc", "Closes them"]],
    a11y: ["The main button has `aria-expanded` and `aria-controls`; each action is a labelled button."],
  },
  Calendar: {
    keyboard: pickerKeys.slice(1, 5),
    a11y: ["A `role=\"grid\"` of days with the month as its label. Only one day is in the Tab order; today has `aria-current=\"date\"`."],
  },
  DatePicker: { keyboard: pickerKeys, a11y: ["The field is a button that announces the label and the picked date. `ref` points at it.", fieldA11y] },
  DateRangePicker: { keyboard: pickerKeys, a11y: ["Pick the start, then the end. The field announces both dates.", fieldA11y] },
  TimePicker: { keyboard: [["Typing", "Filters the times"], ["ArrowDown / ArrowUp", "Move through the times"], ["Enter", "Picks the highlighted time"], ["Esc", "Closes the list"]], a11y: ["A Combobox of times, so it follows the same pattern.", fieldA11y] },
  DateTimePicker: { keyboard: [...pickerKeys, ["Tab", "Moves from the date to the time"]], a11y: ["A DatePicker and a TimePicker in one labelled group.", fieldA11y] },
  Tooltip: { keyboard: [["Focus", "Shows it, like hovering"], ["Esc", "Hides it"]], a11y: ["Has `role=\"tooltip\"` and describes its trigger. Use it for extra information only: touch screens can't hover."] },
  Popover: { keyboard: [["Enter / Space", "Opens it from the trigger"], ...popupKeys], a11y: ["A non-modal `role=\"dialog\"`: focus moves into it when it opens, and Tab can leave it."] },
  Menu: {
    keyboard: [
      ["Enter / Space / ArrowDown", "Open the menu from the trigger"],
      ["ArrowDown / ArrowUp", "Move through the items"],
      ["Typing a letter", "Jumps to the next item that starts with it"],
      ["Enter", "Activates the item"],
      ...popupKeys,
    ],
    a11y: ["Follows the ARIA menu pattern (`role=\"menu\"` and `menuitem`), with focus kept on the active item."],
  },
  Dialog: { keyboard: [["Tab", "Stays inside the dialog"], ["Esc", "Closes it (calls `onClose`)"]], a11y: [dialogA11y, "Labelled by its `title`."] },
  Drawer: { keyboard: [["Tab", "Stays inside the drawer"], ["Esc", "Closes it (calls `onClose`)"]], a11y: [dialogA11y, "Labelled by its `title`."] },
  Modal: { keyboard: [["Tab", "Stays inside it"], ["Esc", "Closes it (calls `onClose`)"]], a11y: [dialogA11y, "There's no title, so give it a `label`."] },
  Backdrop: { keyboard: [["Esc", "Calls `onClose` if you pass one"]], a11y: [dialogA11y, "Without `onClose` it sets `aria-busy`; give it a `label` such as \"Saving\"."] },
  Tabs: {
    keyboard: [
      ["Tab", "Moves to the selected tab, then into its panel"],
      ["ArrowLeft / ArrowRight", "Select the previous / next tab, wrapping around (ArrowUp / ArrowDown when vertical)"],
      ["Home / End", "First / last tab"],
    ],
    a11y: ["Follows the ARIA tabs pattern: `tablist`, `tab` with `aria-selected` and `aria-controls`, and a focusable `tabpanel`. Disabled tabs are skipped."],
  },
  Accordion: { keyboard: [["Enter / Space", "Opens or closes the section"]], a11y: ["Native `<details>` and `<summary>`, so it works without JavaScript and find-in-page opens the matching section."] },
  TreeView: {
    keyboard: [
      ["ArrowDown / ArrowUp", "Next / previous visible item"],
      ["ArrowRight", "Expands an item, or moves to its first child"],
      ["ArrowLeft", "Collapses an item, or moves to its parent"],
      ["Home / End", "First / last visible item"],
      ["Enter", "Selects the item and expands or collapses it"],
      ["Space", "Selects the item"],
    ],
    a11y: ["Follows the ARIA tree pattern (`tree`, `treeitem` with `aria-expanded` and `aria-selected`). Only one item is in the Tab order."],
  },
  DataGrid: {
    keyboard: [["Tab", "Moves through the toolbar, sortable headers, checkboxes and pagination"], ["Enter / Space", "Sorts by the focused header"]],
    a11y: ["A real `<table>` with `aria-sort` on sorted columns and `aria-rowcount` for the filtered total. Give it a `label`.", "With `checkboxSelection`, the selected count is announced through a status message. `loading` sets `aria-busy`.", "Every row has `aria-rowindex`, so with pages or `virtualize` screen readers still say which row of the total it is."],
  },
  Pagination: { keyboard: [["Tab", "Moves between the page buttons"], ["Enter / Space", "Goes to the page"]], a11y: ["A labelled `<nav>`; the current page has `aria-current=\"page\"`."] },
  Stepper: { keyboard: [["Enter / Space", "With `onStepClick`, goes to that step"]], a11y: ["An ordered list; the active step has `aria-current=\"step\"`."] },
  MobileStepper: { a11y: ["The dots are an image labelled \"Step 2 of 5\"; the progress variant is a `role=\"progressbar\"`."] },
  AppBar: { a11y: ["The links are a labelled `<nav>`; the active link has `aria-current=\"page\"`. On phones they move to their own row."] },
  SideNav: { a11y: ["A labelled `<nav>`; the active item has `aria-current=\"page\"`."] },
  BottomNav: { a11y: ["A labelled `<nav>`; the active item has `aria-current=\"page\"`, and each item has a visible label."] },
  Breadcrumbs: { a11y: ["A `<nav aria-label=\"Breadcrumb\">`; the last item is the current page (`aria-current=\"page\"`)."] },
  TableOfContents: { a11y: ["A labelled `<nav>` that marks the section in view with `aria-current`."] },
  SkipLink: { keyboard: [["Tab", "The first Tab on the page shows it; Enter jumps to the main content"]], a11y: ["Lets keyboard and screen reader users skip the navigation. Put it first in `<body>`."] },
  Alert: { a11y: ["`warning` and `danger` use `role=\"alert\"` (announced right away); `info` and `success` use `role=\"status\"` (announced when the reader is idle)."] },
  Badge: { a11y: ["Plain text, so its words carry the meaning: the tone color is only a hint."] },
  CountBadge: { a11y: ["The count is announced through `label` (e.g. \"3 unread messages\"), not as a bare number."] },
  Spinner: { a11y: ["`role=\"status\"` with `label` as its name, so \"Loading\" is announced."] },
  Avatar: { a11y: ["`name` is the image's alt text, or the label of the initials."] },
  AvatarGroup: { a11y: ["A `role=\"group\"`; the \"+3\" overflow is labelled with how many more there are."] },
  Snackbar: { a11y: ["Announced through a `role=\"status\"` live region, without moving focus."] },
  ToastProvider: { a11y: ["Toasts appear in a labelled region and are announced without moving focus. Actions in a toast are reachable with Tab."] },
  Divider: { a11y: ["`role=\"separator\"` with `aria-orientation`."] },
  Progress: { a11y: ["`role=\"progressbar\"` with `aria-valuenow`, `-min` and `-max`; without `value` it's indeterminate."] },
  ProgressCircle: { a11y: ["`role=\"progressbar\"` labelled with `label`."] },
  Skeleton: { a11y: ["Hidden from screen readers (`aria-hidden`); announce loading elsewhere, e.g. with `aria-busy` on the region."] },
  BarChart: { a11y: ["`role=\"img\"` labelled by `description` (else the title). The \"Show as table\" button switches to a data table with the same numbers."] },
  LineChart: { a11y: ["`role=\"img\"` labelled by `description` (else the title). The \"Show as table\" button switches to a data table with the same numbers."] },
  ScatterChart: { a11y: ["`role=\"img\"` labelled by `description` (else the title). The \"Show as table\" button switches to a data table with the same numbers."] },
  PieChart: { a11y: ["`role=\"img\"` labelled by `description` (else the title). The \"Show as table\" button switches to a data table with the same numbers."] },
  Sparkline: { a11y: ["`role=\"img\"`; `label` is required, e.g. \"Sales, last 7 days: rising\"."] },
  Gauge: { a11y: ["`role=\"meter\"` with `aria-valuenow`, `-min` and `-max`."] },
  Transition: { a11y: ["Respects `prefers-reduced-motion`: the effect is skipped, content still shows and hides."] },
  ListItem: { keyboard: [["Enter / Space", "Activates it when it has `href` or `onClick`"]], a11y: ["With `href` it's a link (`aria-current` when `selected`); with `onClick` a button (`aria-pressed`)."] },
};
