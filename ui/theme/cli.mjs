#!/usr/bin/env node
// stylhero-theme: make Stylhero use your brand.
//   npx stylhero-theme init [stylhero-theme.json]           write a starter theme with every color
//   npx stylhero-theme <theme.json> [-o stylhero-theme.css]  check it and write the CSS (stdout without -o)
//   npx stylhero-theme <theme.json> --check                  only check (for CI)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PAIRS, themeIds } from "./tokens-lib.mjs";
import { mergeTheme, starterTheme, themeCss } from "./theme.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const defaults = JSON.parse(readFileSync(join(here, "..", "styles", "tokens.json"), "utf8"));
const args = process.argv.slice(2);
const fail = (msg) => { console.error(msg); process.exit(1); };

const usage = `Usage:
  stylhero-theme init [file]                 write a starter theme (default: stylhero-theme.json)
  stylhero-theme <theme.json> [-o out.css]   check the theme and write its CSS (stdout without -o)
  stylhero-theme <theme.json> --check        only check it

Load the CSS after Stylhero's own CSS, e.g. in globals.css:
  @import "@stylhero/ui/tailwind.css";
  @import "@stylhero/ui/components.css";
  @import "./stylhero-theme.css";`;

if (!args.length || args.includes("-h") || args.includes("--help")) {
  console.log(usage);
  process.exit(args.length ? 0 : 1);
}

if (args[0] === "init") {
  const file = args.slice(1).find((a) => !a.startsWith("-")) ?? "stylhero-theme.json";
  if (existsSync(file) && !args.includes("--force")) fail(`${file} already exists. Pass --force to overwrite it.`);
  writeFileSync(file, JSON.stringify(starterTheme(defaults), null, 2) + "\n");
  console.error(`Wrote ${file} with all ${defaults.color.tokens.length} colors and the fonts.
Change what you need (delete the rest, or leave it: unchanged values aren't written out), then run:
  npx stylhero-theme ${file} -o stylhero-theme.css`);
  process.exit(0);
}

const file = args[0];
const outIndex = args.findIndex((a) => a === "-o" || a === "--out");
const out = outIndex >= 0 ? args[outIndex + 1] : null;
if (outIndex >= 0 && !out) fail("-o needs a file name, e.g. -o stylhero-theme.css");
const unknown = [];
for (let i = 1; i < args.length; i++) {
  if (args[i] === "-o" || args[i] === "--out") { i++; continue; }
  if (args[i] !== "--check") unknown.push(args[i]);
}
if (unknown.length) fail(`Unknown option ${unknown.join(" ")}\n\n${usage}`);

let theme;
try {
  theme = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  fail(e.code === "ENOENT" ? `Can't find ${file}. Create one with: npx stylhero-theme init` : `${file} isn't valid JSON: ${e.message}`);
}

const { tokens, errors } = mergeTheme(defaults, theme);
if (errors.length) {
  const contrast = errors.some((e) => e.startsWith("contrast "));
  fail(`${file} has ${errors.length} problem${errors.length > 1 ? "s" : ""}:\n  - ${errors.join("\n  - ")}` +
    (contrast ? `\n\nText needs 4.5:1 against its background and control borders 3:1 (WCAG AA). Darken or lighten one side of each pair.` : "") +
    `\nNo CSS was written.`);
}

const { css, summary } = themeCss(defaults, tokens, { source: basename(file) });
const parts = [
  summary.colors && `${summary.colors} color${summary.colors > 1 ? "s" : ""}`,
  summary.shadows && `${summary.shadows} shadow${summary.shadows > 1 ? "s" : ""}`,
  summary.fonts && `${summary.fonts} font${summary.fonts > 1 ? "s" : ""}`,
  summary.sizes && `${summary.sizes} size${summary.sizes > 1 ? "s" : ""}`,
].filter(Boolean);
const report = `${parts.length ? parts.join(", ") + " changed" : "No changes from the defaults"}. Contrast OK (${PAIRS.length} pairs × ${themeIds(defaults).length} themes).`;

if (args.includes("--check")) { console.error(`${file}: ${report}`); process.exit(0); }
if (out) {
  writeFileSync(out, css);
  console.error(`Wrote ${out}: ${report}`);
} else {
  process.stdout.write(css);
}
