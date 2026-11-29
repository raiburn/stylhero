// Generates styles/tokens.css and styles/tailwind.css from ../tokens.json (the source of truth),
// copies tokens.json into the Claude design system mirror, and checks text contrast.
// Run: npm run tokens   (also runs before every build)
import { readFileSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PAIRS, contrastErrors, validate, valueIn as valueInTheme } from "../theme/tokens-lib.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const src = join(root, "tokens.json");
const stylesDir = join(here, "..", "styles");
const mirror = join(root, "claude-design-system", "project", "tokens.json");

const tokens = JSON.parse(readFileSync(src, "utf8"));
const errors = [];

// ---------- read ----------
const themes = tokens.color.themes.map((t) => t.id);
const [baseTheme, ...otherThemes] = themes;
const darkTheme = themes.find((t) => t === "dark");

const valueIn = (token, theme) => valueInTheme(tokens, token, theme);

errors.push(...validate(tokens), ...contrastErrors(tokens));

if (errors.length) {
  console.error("tokens.json has problems:\n  - " + errors.join("\n  - "));
  process.exit(1);
}

// ---------- tokens.css ----------
const firstFamily = (stack) => stack.split(",")[0].trim();
const families = tokens.type.families;
// Each family reads a next/font variable; families sharing a font share the variable.
const fontVar = (key) => {
  const owner = Object.keys(families).find((k) => firstFamily(families[k]) === firstFamily(families[key]));
  return owner === "display" && "sans" in families && firstFamily(families.sans) === firstFamily(families.display) ? "sans" : owner;
};
const fontLines = Object.entries(families).map(([key, stack]) => {
  const [first, ...rest] = stack.split(",").map((s) => s.trim());
  return `  --font-${key}: var(--next-font-${fontVar(key)}, ${first}), ${rest.join(", ")};`;
});

const themed = (theme, indent) => [
  ...tokens.color.tokens.map((t) => `${indent}--${t.name}: ${valueIn(t, theme)};`),
  ...(tokens.shadow?.tokens ?? []).map((t) => `${indent}--${t.name}: ${valueIn(t, theme)};`),
];
const plain = (family) => (tokens[family]?.tokens ?? []).map((t) => `  --${t.name}: ${t.value};`);

const nextFontNote = `  /* next/font: load ${firstFamily(families.sans).replace(/"/g, "")} with \`variable: "--next-font-sans"\` and these pick it up */`;

let css = `/* GENERATED from tokens.json by scripts/build-tokens.mjs. Do not edit; edit tokens.json and run \`npm run tokens\`. */

:root {
${themed(baseTheme, "  ").join("\n")}

${nextFontNote}
${fontLines.join("\n")}

${plain("spacing").join("\n")}

${plain("radius").join("\n")}

  color-scheme: ${baseTheme === "dark" ? "dark" : "light"};
}
`;

if (darkTheme && darkTheme !== baseTheme) {
  css += `
/* Dark values, used by the OS setting unless data-theme="${baseTheme}" forces ${baseTheme} */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="${baseTheme}"]) {
${themed("dark", "    ").join("\n")}
    color-scheme: dark;
  }
}
`;
}
for (const theme of otherThemes) {
  css += `
:root[data-theme="${theme}"] {
${themed(theme, "  ").join("\n")}
  color-scheme: ${theme === "dark" ? "dark" : "light"};
}
`;
}
css += `
body {
  background: var(--surface);
  color: var(--ink);
  font: 400 16px/24px var(--font-sans);
}
`;

// ---------- tailwind.css ----------
const TAILWIND_DEFAULT_FONTS = new Set(["sans", "serif", "mono"]);
const tw = `/*
  GENERATED from tokens.json by scripts/build-tokens.mjs. Do not edit; edit tokens.json and run \`npm run tokens\`.

  Stylhero for Tailwind CSS v4. In your app's globals.css:
    @import "tailwindcss";
    @import "@stylhero/ui/tailwind.css";
  Gives you bg-primary, text-ink, border-line, font-display, rounded-lg, ...
  Spacing already matches: p-4 = 16px = --space-4.
*/
@import "./tokens.css";

@theme inline {
${tokens.color.tokens.map((t) => `  --color-${t.name}: var(--${t.name});`).join("\n")}
${(tokens.shadow?.tokens ?? []).map((t) => `  --${t.name}: var(--${t.name});`).join("\n")}
}

/* Tailwind's font-sans/mono and rounded-* read --font-* and --radius-*,
   which tokens.css already defines, so they use Stylhero values. Extra font families: */
@theme {
${Object.entries(families).filter(([k]) => !TAILWIND_DEFAULT_FONTS.has(k)).map(([k, v]) => `  --font-${k}: ${v};`).join("\n")}
}
`;

// ---------- tailwind-preset.cjs (Tailwind CSS v3) ----------
const strip = (name, prefix) => name.replace(new RegExp("^" + prefix + "-"), "");
const presetTheme = {
  colors: Object.fromEntries(tokens.color.tokens.map((t) => [t.name, `var(--${t.name})`])),
  fontFamily: Object.fromEntries(Object.keys(families).map((k) => [k, [`var(--font-${k})`]])),
  borderRadius: Object.fromEntries((tokens.radius?.tokens ?? []).map((t) => [strip(t.name, "radius"), `var(--${t.name})`])),
  boxShadow: Object.fromEntries((tokens.shadow?.tokens ?? []).map((t) => [strip(t.name, "shadow"), `var(--${t.name})`])),
};
const preset = [
  "/*",
  "  GENERATED from tokens.json by scripts/build-tokens.mjs. Do not edit; edit tokens.json and run `npm run tokens`.",
  "",
  "  Stylhero for Tailwind CSS v3 (the v4 equivalent is tailwind.css). In tailwind.config:",
  '    presets: [require("@stylhero/ui/tailwind-preset")]',
  "  Load the CSS before Tailwind's layers, with postcss-import in your PostCSS config:",
  '    @import "@stylhero/ui/styles/tokens.css";',
  '    @import "@stylhero/ui/styles/components.css";',
  "    @tailwind base; @tailwind components; @tailwind utilities;",
  "  postcss-import inlines components.css, so Tailwind v3 moves its `@layer components`",
  "  rules into its own components layer (after preflight, before utilities).",
  "  Values are CSS variables, so light and dark come from tokens.css.",
  "*/",
  "module.exports = " + JSON.stringify({ theme: { extend: presetTheme } }, null, 2) + ";",
  "",
].join("\n");

writeFileSync(join(stylesDir, "tokens.css"), css);
writeFileSync(join(stylesDir, "tailwind.css"), tw);
writeFileSync(join(stylesDir, "tailwind-preset.cjs"), preset);
// the defaults stylhero-theme merges a team's theme over (also importable as @stylhero/ui/tokens.json)
copyFileSync(src, join(stylesDir, "tokens.json"));
if (existsSync(dirname(mirror))) copyFileSync(src, mirror);

console.log(
  `tokens: ${tokens.color.tokens.length} colors × ${themes.length} themes, ` +
  `${Object.keys(families).length} font families, ${plain("spacing").length} spacing, ${plain("radius").length} radii, ` +
  `${tokens.shadow?.tokens.length ?? 0} shadows. Contrast OK (${PAIRS.length} pairs × ${themes.length} themes).`
);
