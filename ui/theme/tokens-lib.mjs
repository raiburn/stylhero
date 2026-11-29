// Shared by scripts/build-tokens.mjs (Stylhero's own tokens) and theme/cli.mjs
// (a team's theme): reading token values, validation and the contrast rules.

/** [foreground, background, minimum ratio, note?]; checked in every theme. */
export const PAIRS = [
  ["ink", "surface", 4.5], ["ink", "surface-raised", 4.5],
  ["ink-muted", "surface", 4.5], ["ink-muted", "surface-raised", 4.5],
  ["on-primary", "primary", 4.5], ["on-primary", "primary-hover", 4.5],
  ["primary", "surface-raised", 4.5], ["primary", "primary-soft", 4.5], ["primary", "sky-soft", 4.5],
  ["accent-ink", "accent-soft", 4.5], ["success", "success-soft", 4.5], ["danger", "danger-soft", 4.5],
  ["on-accent", "accent", 4.5], ["ink", "sky-soft", 4.5],
  // non-text: control borders must stay visible (WCAG 1.4.11)
  ["line-strong", "surface", 3], ["line-strong", "surface-raised", 3], ["line-strong", "surface-sunken", 3],
  ["ink-muted", "surface-raised", 3, "control borders (checkbox, switch track)"],
];

export const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export const themeIds = (tokens) => tokens.color.themes.map((t) => t.id);

/** A token's value in a theme; a plain string applies to every theme. */
export const valueIn = (tokens, token, theme) =>
  typeof token.value === "string" ? token.value : token.value[theme] ?? token.value[themeIds(tokens)[0]];

const lum = (hex) => {
  let h = hex.slice(1);
  if (h.length <= 4) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio between two hex colors. */
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** Hex colors and unique names. Returns a list of problems (empty when fine). */
export function validate(tokens) {
  const errors = [];
  for (const t of tokens.color.tokens) {
    for (const theme of themeIds(tokens)) {
      const v = valueIn(tokens, t, theme);
      if (!HEX.test(v)) errors.push(`color "${t.name}" (${theme}): "${v}" is not a hex color`);
    }
  }
  const names = new Set();
  for (const family of ["color", "spacing", "radius", "shadow"]) {
    for (const t of tokens[family]?.tokens ?? []) {
      if (names.has(t.name)) errors.push(`token name "${t.name}" is used twice`);
      names.add(t.name);
    }
  }
  return errors;
}

/** Every PAIRS rule in every theme. Returns a list of failures (empty when fine). */
export function contrastErrors(tokens) {
  const errors = [];
  const byName = Object.fromEntries(tokens.color.tokens.map((t) => [t.name, t]));
  for (const [fg, bg, min] of PAIRS) {
    if (!byName[fg] || !byName[bg]) continue;
    for (const theme of themeIds(tokens)) {
      const r = ratio(valueIn(tokens, byName[fg], theme), valueIn(tokens, byName[bg], theme));
      if (r < min) errors.push(`contrast ${fg} on ${bg} (${theme}) is ${r.toFixed(2)}:1, needs ${min}:1`);
    }
  }
  return errors;
}
