// node --test test/theme.test.mjs  (part of npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mergeTheme, starterTheme, themeCss } from "../theme/theme.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const cli = join(here, "..", "theme", "cli.mjs");
const defaults = JSON.parse(readFileSync(join(here, "..", "styles", "tokens.json"), "utf8"));

const violet = {
  colors: {
    primary: { light: "#6d28d9", dark: "#a78bfa" },
    "primary-hover": { light: "#5b21b6", dark: "#c4b5fd" },
    "primary-soft": { light: "#ede9fe", dark: "#2e1065" },
    "on-primary": { light: "#ffffff", dark: "#1e1035" },
  },
  fonts: { sans: '"Inter", system-ui, sans-serif' },
  radius: { "radius-md": "6px" },
};

const block = (css, selector) => {
  const start = css.indexOf(selector);
  return start < 0 ? "" : css.slice(start, css.indexOf("}", start));
};

test("the shipped defaults match the repo's tokens.json", () => {
  assert.deepEqual(defaults, JSON.parse(readFileSync(join(here, "..", "..", "tokens.json"), "utf8")));
});

test("the starter theme passes and changes nothing", () => {
  const { tokens, errors } = mergeTheme(defaults, starterTheme(defaults));
  assert.deepEqual(errors, []);
  const { css, summary } = themeCss(defaults, tokens);
  assert.deepEqual(summary, { colors: 0, shadows: 0, fonts: 0, sizes: 0 });
  assert.ok(!css.includes("--"), "no variables are overridden");
});

test("a brand theme overrides only what changed, per theme", () => {
  const { tokens, errors } = mergeTheme(defaults, violet);
  assert.deepEqual(errors, []);
  const { css, summary } = themeCss(defaults, tokens, { source: "violet.json" });
  assert.deepEqual(summary, { colors: 4, shadows: 0, fonts: 1, sizes: 1 });

  const light = block(css, ":root {");
  assert.match(light, /--primary: #6d28d9;/);
  assert.match(light, /--font-sans: var\(--next-font-sans, "Inter"\), system-ui, sans-serif;/);
  assert.match(light, /--radius-md: 6px;/);
  assert.doesNotMatch(light, /--on-primary/, "white on-primary is already the light default");

  for (const sel of [':root:not([data-theme="light"])', ':root[data-theme="dark"]']) {
    const dark = block(css, sel);
    assert.match(dark, /--primary: #a78bfa;/, sel);
    assert.match(dark, /--on-primary: #1e1035;/, sel);
  }
});

test("a light-only change leaves the dark values alone", () => {
  const { tokens, errors } = mergeTheme(defaults, { colors: { "primary-soft": { light: "#e0e7ff" } } });
  assert.deepEqual(errors, []);
  const { css } = themeCss(defaults, tokens);
  assert.match(block(css, ":root {"), /--primary-soft: #e0e7ff;/);
  assert.ok(!css.includes("prefers-color-scheme") && !css.includes('data-theme="dark"'));
});

test("contrast failures are reported per pair and theme", () => {
  const { errors } = mergeTheme(defaults, { colors: { primary: "#9ca3af" } });
  assert.ok(errors.includes("contrast on-primary on primary (light) is 2.54:1, needs 4.5:1"), errors.join("\n"));
  assert.ok(errors.every((e) => e.startsWith("contrast ")));
});

test("control borders are held to 3:1", () => {
  const { errors } = mergeTheme(defaults, { colors: { "line-strong": { light: "#d1d5db" } } });
  assert.ok(errors.some((e) => e.startsWith("contrast line-strong on surface (light)") && e.endsWith("needs 3:1")), errors.join("\n"));
});

test("unknown names suggest the closest one; bad values are named", () => {
  assert.deepEqual(mergeTheme(defaults, { colors: { "primry-soft": "#fff" } }).errors,
    ['colors: unknown token "primry-soft". Did you mean "primary-soft"?']);
  assert.deepEqual(mergeTheme(defaults, { colours: {} }).errors,
    ['unknown section "colours". Use: colors, fonts, radius, spacing, shadow.']);
  assert.deepEqual(mergeTheme(defaults, { colors: { primary: "purple" } }).errors.slice(0, 1),
    ['color "primary" (light): "purple" is not a hex color']);
  assert.deepEqual(mergeTheme(defaults, { fonts: { body: "Inter" } }).errors,
    ['fonts: unknown family "body". Families: display, sans, mono.']);
});

test("CLI: init, write CSS, and refuse to write on problems", () => {
  const dir = mkdtempSync(join(tmpdir(), "stylhero-theme-"));
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { cwd: dir, encoding: "utf8", stdio: "pipe" });

  run("init");
  assert.ok(existsSync(join(dir, "stylhero-theme.json")));
  assert.throws(() => run("init"), /already exists/);

  writeFileSync(join(dir, "violet.json"), JSON.stringify(violet));
  run("violet.json", "-o", "violet.css");
  assert.match(readFileSync(join(dir, "violet.css"), "utf8"), /--primary: #6d28d9;/);

  writeFileSync(join(dir, "low.json"), JSON.stringify({ colors: { primary: "#9ca3af" } }));
  assert.throws(() => run("low.json", "-o", "low.css"), (e) => e.status === 1 && /needs 4\.5:1/.test(e.stderr) && /No CSS was written/.test(e.stderr));
  assert.ok(!existsSync(join(dir, "low.css")));

  assert.throws(() => run("violet.json", "--colour"), /Unknown option --colour/);
});
