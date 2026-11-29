// Turns a team's theme file into CSS that overrides Stylhero's variables.
// The theme is merged over Stylhero's defaults and must pass the same checks
// (valid colors, every contrast pair in every theme) before any CSS is written.
import { contrastErrors, themeIds, validate, valueIn } from "./tokens-lib.mjs";

/**
 * Theme file shape (every section optional):
 * {
 *   "colors":  { "primary": { "light": "#7c3aed", "dark": "#a78bfa" }, "on-primary": "#ffffff" },
 *   "fonts":   { "sans": "\"Inter\", system-ui, sans-serif" },
 *   "radius":  { "radius-md": "6px" },
 *   "spacing": { "space-4": "16px" },
 *   "shadow":  { "shadow-card": { "light": "...", "dark": "..." } }
 * }
 * A plain string applies to every theme. Extra keys on a color (like "usage") are ignored.
 */

const SECTIONS = { colors: "color", radius: "radius", spacing: "spacing", shadow: "shadow" };
const THEMED = new Set(["color", "shadow"]);

const distance = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
const suggest = (name, known) => {
  const best = known.map((k) => [k, distance(name, k)]).sort((x, y) => x[1] - y[1])[0];
  // only suggest a near-miss (a typo), not any short word that happens to be close
  return best && best[1] <= Math.max(1, Math.floor(name.length / 3)) ? ` Did you mean "${best[0]}"?` : "";
};

/** Starter theme: every color with its light and dark value and what it's for. */
export function starterTheme(defaults) {
  const themes = themeIds(defaults);
  return {
    colors: Object.fromEntries(defaults.color.tokens.map((t) => [
      t.name,
      { ...Object.fromEntries(themes.map((th) => [th, valueIn(defaults, t, th)])), ...(t.usage ? { usage: t.usage } : {}) },
    ])),
    fonts: { ...defaults.type.families },
  };
}

/** Merge a theme over the defaults. Returns { tokens, errors }. */
export function mergeTheme(defaults, theme) {
  const errors = [];
  const tokens = structuredClone(defaults);
  const themes = themeIds(defaults);
  if (!theme || typeof theme !== "object" || Array.isArray(theme)) return { tokens, errors: ["the theme must be a JSON object"] };

  for (const key of Object.keys(theme)) {
    if (key.startsWith("$")) continue;
    if (!(key in SECTIONS) && key !== "fonts") errors.push(`unknown section "${key}". Use: colors, fonts, radius, spacing, shadow.`);
  }

  for (const [section, family] of Object.entries(SECTIONS)) {
    const entries = theme[section];
    if (entries == null) continue;
    if (typeof entries !== "object" || Array.isArray(entries)) { errors.push(`"${section}" must be an object`); continue; }
    const list = tokens[family]?.tokens ?? [];
    const known = list.map((t) => t.name);
    for (const [name, raw] of Object.entries(entries)) {
      const token = list.find((t) => t.name === name);
      if (!token) { errors.push(`${section}: unknown token "${name}".${suggest(name, known)}`); continue; }
      if (typeof raw === "string") { token.value = THEMED.has(family) ? Object.fromEntries(themes.map((th) => [th, raw])) : raw; continue; }
      if (!THEMED.has(family) || typeof raw !== "object" || raw === null) {
        errors.push(`${section}: "${name}" must be ${THEMED.has(family) ? `a string or { ${themes.map((t) => `"${t}"`).join(", ")} }` : "a string"}`);
        continue;
      }
      const prev = token.value;
      token.value = {};
      for (const th of themes) {
        const v = raw[th] ?? (typeof prev === "string" ? prev : prev[th]);
        if (typeof v !== "string") errors.push(`${section}: "${name}" (${th}) must be a string`);
        token.value[th] = v;
      }
    }
  }

  if (theme.fonts != null) {
    if (typeof theme.fonts !== "object" || Array.isArray(theme.fonts)) errors.push(`"fonts" must be an object`);
    else for (const [key, stack] of Object.entries(theme.fonts)) {
      if (!(key in tokens.type.families)) errors.push(`fonts: unknown family "${key}".${suggest(key, Object.keys(tokens.type.families)) || ` Families: ${Object.keys(tokens.type.families).join(", ")}.`}`);
      else if (typeof stack !== "string" || !stack.trim()) errors.push(`fonts: "${key}" must be a font stack, e.g. "\\"Inter\\", system-ui, sans-serif"`);
      else tokens.type.families[key] = stack;
    }
  }

  if (!errors.length) {
    // plain-string color checks first, so contrast math never sees a bad value
    const colorErrors = validate(tokens).filter((e) => e.startsWith("color "));
    errors.push(...colorErrors);
    if (!colorErrors.length) errors.push(...contrastErrors(tokens));
  }
  return { tokens, errors };
}

const firstFamily = (stack) => stack.split(",")[0].trim();

/** CSS overriding only what differs from the defaults. */
export function themeCss(defaults, tokens, { source = "your theme file" } = {}) {
  const themes = themeIds(defaults);
  const [base, ...others] = themes;
  const changed = (family) => (tokens[family]?.tokens ?? []).filter((t) => {
    const d = defaults[family].tokens.find((x) => x.name === t.name);
    return JSON.stringify(d.value) !== JSON.stringify(t.value);
  });
  const colors = [...changed("color"), ...changed("shadow")];
  const plain = [...changed("spacing"), ...changed("radius")];
  const families = tokens.type.families;
  const fontKeys = Object.keys(families).filter((k) => families[k] !== defaults.type.families[k]);
  const fontVar = (key) => {
    const owner = Object.keys(families).find((k) => firstFamily(families[k]) === firstFamily(families[key]));
    return owner === "display" && "sans" in families && firstFamily(families.sans) === firstFamily(families.display) ? "sans" : owner;
  };
  const fonts = fontKeys.map((key) => {
    const [first, ...rest] = families[key].split(",").map((s) => s.trim());
    return `  --font-${key}: var(--next-font-${fontVar(key)}, ${first})${rest.length ? ", " + rest.join(", ") : ""};`;
  });

  const defaultToken = (t) => [...defaults.color.tokens, ...(defaults.shadow?.tokens ?? [])].find((x) => x.name === t.name);
  // a dark (or other theme) override is only needed where the theme's value differs from Stylhero's value there
  const differs = (t, th) => valueIn(tokens, t, th) !== valueIn(defaults, defaultToken(t), th);
  const lines = (th, indent, list) => list.map((t) => `${indent}--${t.name}: ${valueIn(tokens, t, th)};`);

  let css = `/* GENERATED by stylhero-theme from ${source}. Do not edit; edit the theme file and run stylhero-theme again.
   Load it after Stylhero's CSS (tokens.css, tailwind.css or components.css). */
`;
  const rootLines = [...lines(base, "  ", colors.filter((t) => differs(t, base))), ...fonts, ...plain.map((t) => `  --${t.name}: ${t.value};`)];
  if (rootLines.length) css += `\n:root {\n${rootLines.join("\n")}\n}\n`;

  for (const th of others) {
    const list = colors.filter((t) => differs(t, th));
    if (!list.length) continue;
    if (th === "dark") {
      css += `\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="${base}"]) {\n${lines(th, "    ", list).join("\n")}\n  }\n}\n`;
    }
    css += `\n:root[data-theme="${th}"] {\n${lines(th, "  ", list).join("\n")}\n}\n`;
  }
  const summary = { colors: changed("color").length, shadows: changed("shadow").length, fonts: fontKeys.length, sizes: plain.length };
  return { css, summary };
}

