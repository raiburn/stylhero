// node --test test/rtl.test.mjs  (part of npm test)
// Keeps the component CSS right-to-left safe: sides are written as logical properties
// (margin-inline-start, inset-inline-end, text-align: start…) so dir="rtl" mirrors the layout.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../styles/components.css", import.meta.url), "utf8");
// comments out, one declaration per entry, with its line number
const declarations = css
  .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "))
  .split("\n")
  .flatMap((line, i) => line.split(/[;{}]/).map((d) => ({ d: d.trim(), line: i + 1, text: line })))
  .filter((x) => x.d.includes(":"));

test("no physical left/right properties in components.css", () => {
  const physical = /^((margin|padding|border)-(left|right)(-\w+)?|left|right|border-(top|bottom)-(left|right)-radius)\s*:|^(text-align|float)\s*:\s*(left|right)\b/;
  // centering with left: 50% + translateX(-50%) is direction-neutral
  const bad = declarations.filter((x) => physical.test(x.d) && !(x.d.startsWith("left: 50%") && x.text.includes("translateX(-50%)")));
  assert.deepEqual(bad.map((x) => `line ${x.line}: ${x.d}`), [], "use the logical property (margin-inline-start, inset-inline-end, text-align: start…)");
});

test("shorthands don't give the left and right sides different values", () => {
  const sides = (v) => v.split(/\s+(?![^(]*\))/);
  const bad = declarations.filter(({ d }) => {
    const m = d.match(/^(margin|padding|border-radius)\s*:\s*(.+)$/);
    if (!m) return false;
    const v = sides(m[2].replace(/!important/, "").trim());
    if (m[1] === "border-radius") return v.length === 4 ? !(v[0] === v[1] && v[2] === v[3]) : v.length === 2 ? v[0] !== v[1] : v.length === 3 ? !(v[0] === v[1] && v[1] === v[2]) : false;
    return v.length === 4 && v[1] !== v[3];
  });
  assert.deepEqual(bad.map((x) => `line ${x.line}: ${x.d}`), [], "split it into -block and -inline (or logical corner radii)");
});

test("sideways motion follows the reading direction", () => {
  const moves = declarations.filter(({ d }) => /translateX\((?!-50%\))/.test(d) || /translate\((?!-50%,)[^,]+,/.test(d));
  const bad = moves.filter(({ d }) => !d.includes("var(--sh-dir"));
  assert.deepEqual(bad.map((x) => `line ${x.line}: ${x.d}`), [], "multiply by var(--sh-dir, 1)");
});
