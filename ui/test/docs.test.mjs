// node --test test/docs.test.mjs  (part of npm test)
// The component reference is generated from the source; these keep it complete and correct.
import { test } from "node:test";
import assert from "node:assert/strict";
import { extractComponents } from "../docs/extract.mjs";
import { exampleSources } from "../docs/pages.mjs";
import { notes } from "../docs/notes.mjs";

const all = extractComponents();
const components = all.filter((c) => c.group !== "Icons");
const byName = Object.fromEntries(all.map((c) => [c.name, c]));
const sources = exampleSources();

test("every exported component is found, with a description", () => {
  assert.ok(components.length >= 90, `only ${components.length} components`);
  const undocumented = components.filter((c) => !c.description).map((c) => c.name);
  assert.deepEqual(undocumented, [], "add a /** JSDoc */ comment above these components");
});

test("every component has a live example in docs/examples.tsx", () => {
  assert.deepEqual(components.filter((c) => !sources[c.name]).map((c) => c.name), []);
});

test("notes only name real components, and interactive ones have keyboard notes", () => {
  assert.deepEqual(Object.keys(notes).filter((n) => !byName[n]), []);
  const interactive = ["Button", "Combobox", "DatePicker", "Menu", "Tabs", "TreeView", "Dialog", "Slider", "NumberInput", "RadioGroup", "ToggleGroup", "Rating", "Calendar", "Popover", "Tooltip", "Drawer"];
  assert.deepEqual(interactive.filter((n) => !notes[n]?.keyboard?.length), []);
});

test("props: types as written, defaults from destructuring, JSDoc descriptions", () => {
  const prop = (c, p) => byName[c].props.find((x) => x.name === p);
  assert.equal(prop("Combobox", "emptyText").default, '"No matches"');
  assert.equal(prop("Combobox", "emptyText").description, "Shown when nothing matches.");
  assert.equal(prop("Combobox", "options").required, false, "optional once loadOptions fetches them");
  assert.equal(prop("Combobox", "loadOptions").type, "(query: string, signal: AbortSignal) => Promise<Array<ComboboxOption | string>>");
  assert.equal(prop("Combobox", "debounceMs").default, "250");
  assert.equal(prop("DataGrid", "virtualize").type, "boolean");
  assert.equal(prop("Combobox", "multiple").type, "boolean");
  assert.equal(prop("Combobox", "onValueChange").type, "((value: string | null) => void) | ((value: string[]) => void)");
  assert.equal(prop("DataGrid", "pageSize").default, "10");
  assert.equal(prop("Button", "variant").type, '"primary" | "secondary" | "ghost" | "danger"');
  assert.equal(prop("Button", "href").type, "string", "a prop React also declares still counts as the component's");
});

test("inherited HTML attributes are summarized, not listed", () => {
  assert.equal(byName.Button.inherits, "button");
  assert.equal(byName.Input.inherits, "input");
  assert.equal(byName.Card.inherits, "div");
  assert.ok(!byName.Button.props.some((p) => p.name === "onClick" || p.name === "type"));
  assert.ok(byName.Combobox.refTarget && byName.Button.refTarget && !byName.Card.refTarget);
});

test("types used by props are shown, one level of nesting included", () => {
  assert.deepEqual(byName.Menu.types.map((t) => t.name), ["MenuItem", "MenuAction"]);
  assert.match(byName.Tabs.types[0].source, /^type TabItem = \{ id: string;/);
});

test("example code shows its imports and helpers, not same-named locals", () => {
  assert.match(sources.DataGrid, /^import \{ Badge, DataGrid, Stack, type GridColumn \} from "@stylhero\/ui";/);
  assert.match(sources.DataGrid, /const parts: Part\[\]/);
  assert.ok(!sources.Combobox.includes("type Part"), "Combobox's own `parts` state isn't the DataGrid data");
  assert.match(sources.Fade, /^import \{ useState, type ReactNode \} from "react";/);
});

// @stylhero/native: same generator, run against native/src (needs native/node_modules)
const { nativeRoot } = await import("../docs/extract.mjs");
const { PACKAGES } = await import("../docs/pages.mjs");
const native = extractComponents({ root: nativeRoot });
const nativeByName = Object.fromEntries(native.map((c) => [c.name, c]));
const nativeSources = exampleSources(PACKAGES.native.examples);

test("native: every component is found, grouped, described, with an example", () => {
  assert.ok(native.length >= 32, `only ${native.length} native components`);
  assert.deepEqual(native.filter((c) => !c.description).map((c) => c.name), [], "add a /** JSDoc */ comment above these components");
  assert.deepEqual(native.filter((c) => !nativeSources[c.name]).map((c) => c.name), []);
  assert.deepEqual([...new Set(native.map((c) => c.group))], ["Theme", "Core", "Feedback", "Inputs", "Navigation", "Overlays"]);
  assert.match(nativeSources.Select, /^import \{ useState \} from "react";\nimport \{ Select \} from "@stylhero\/native";/);
});

test("native: notes name real components, and every input has screen reader notes", () => {
  const notes = PACKAGES.native.notes;
  assert.deepEqual(Object.keys(notes).filter((n) => !nativeByName[n]), []);
  const inputs = native.filter((c) => c.group === "Inputs").map((c) => c.name);
  assert.deepEqual(inputs.filter((n) => !notes[n]?.a11y?.length), []);
});

test("native: props come from the source, React Native props are summarized", () => {
  const prop = (c, p) => nativeByName[c].props.find((x) => x.name === p);
  assert.equal(prop("NumberInput", "step").default, "1");
  assert.equal(prop("NumberInput", "value").type, "number | null");
  assert.equal(prop("Stepper", "variant").type, '"bar" | "dots"');
  assert.equal(nativeByName.Button.inherits, "rn:Pressable");
  assert.equal(nativeByName.TextField.inherits, "rn:TextInput");
  assert.equal(nativeByName.Textarea.inherits, "rn:TextInput");
  assert.equal(nativeByName.Card.inherits, "rn:View");
  assert.equal(nativeByName.Slider.inherits, null);
  assert.ok(!nativeByName.Button.props.some((p) => p.name === "onPress" || p.name === "hitSlop"));
  assert.deepEqual(nativeByName.Select.types.map((t) => t.name), ["SelectOption"]);
});
