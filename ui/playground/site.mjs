// Builds the public demo site (GitHub Pages) from the playground:
//   npm run site            -> writes ui/site/ (open ui/site/index.html, or serve the folder)
// A production, minified bundle of the same demo the tests use, plus a short
// intro banner with install instructions and links.
import { build } from "esbuild";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { basename, dirname, join } from "node:path";
import { mergeTheme, themeCss } from "../theme/theme.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ui = join(here, "..");
const out = join(ui, "site");
const { version } = JSON.parse(await readFile(join(ui, "package.json"), "utf8"));

await rm(out, { recursive: true, force: true });
await mkdir(join(out, "styles"), { recursive: true });
await mkdir(join(out, "themes"), { recursive: true });

await build({
  entryPoints: [join(here, "demo.tsx")],
  outfile: join(out, "demo.js"),
  bundle: true,
  format: "iife",
  jsx: "automatic",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "info",
});

await cp(join(ui, "styles", "tokens.css"), join(out, "styles", "tokens.css"));
await cp(join(ui, "styles", "components.css"), join(out, "styles", "components.css"));
await cp(join(ui, "logo", "stylhero-mark.svg"), join(out, "favicon.svg"));

// example brand themes, built the same way `npx stylhero-theme` builds a team's theme
const defaults = JSON.parse(await readFile(join(ui, "styles", "tokens.json"), "utf8"));
const themes = [];
for (const file of (await readdir(join(here, "themes"))).filter((f) => f.endsWith(".json")).sort()) {
  const { tokens, errors } = mergeTheme(defaults, JSON.parse(await readFile(join(here, "themes", file), "utf8")));
  if (errors.length) throw new Error(`playground/themes/${file}:\n  - ${errors.join("\n  - ")}`);
  const id = basename(file, ".json");
  await writeFile(join(out, "themes", `${id}.css`), themeCss(defaults, tokens, { source: file }).css);
  themes.push(id);
}
// GitHub Pages runs Jekyll unless told not to
await writeFile(join(out, ".nojekyll"), "");

const repo = "https://github.com/raiburn/stylhero";
const npm = "https://www.npmjs.com/package/@stylhero/ui";
const description =
  "Stylhero: an accessible design system for React, Next.js and React Native. Live demo of every @stylhero/ui component.";

await writeFile(
  join(out, "index.html"),
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stylhero: live demo</title>
<meta name="description" content="${description}">
<meta property="og:title" content="Stylhero design system">
<meta property="og:description" content="${description}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono&display=swap">
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/components.css">
<link rel="stylesheet" id="sh-theme" disabled>
<style>
  body { margin: 0; }
  .intro { background: var(--surface-sunken); border-bottom: 1px solid var(--line); color: var(--ink); font-family: var(--font-sans); }
  .intro__inner { max-width: 1280px; margin: 0 auto; padding: var(--space-3) var(--space-6); display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-6); }
  .intro__text { margin: 0; flex: 1 1 320px; font-size: 14px; line-height: 1.5; color: var(--ink-muted); }
  .intro__text strong { color: var(--ink); font-family: var(--font-display); }
  .intro__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
  .intro code { font-family: var(--font-mono); font-size: 13px; background: var(--surface-raised); border: 1px solid var(--line); border-radius: var(--radius-sm); padding: 6px 10px; color: var(--ink); user-select: all; }
  .intro a.sh-btn { text-decoration: none; }
  .intro__theme { display: inline-flex; align-items: center; gap: var(--space-2); font-size: 13px; color: var(--ink-muted); }
  .intro__theme select.sh-input { height: 32px; padding-block: 0; font-size: 13px; width: auto; }
  @media (max-width: 600px) { .intro__inner { padding: var(--space-3) var(--space-4); } }
</style>
</head>
<body>
<header class="intro" aria-label="About this page">
  <div class="intro__inner">
    <p class="intro__text"><strong>Stylhero ${version}</strong>: an accessible design system for React and Next.js. Everything below is a live, working demo built only from <code>@stylhero/ui</code> components. Try the keyboard, switch your OS to dark mode, or pick a brand theme made with <code>npx stylhero-theme</code>.</p>
    <div class="intro__actions">
      <code>npm i @stylhero/ui</code>
      <a class="sh-btn sh-btn--secondary sh-btn--sm" href="${repo}#readme">Docs on GitHub</a>
      <a class="sh-btn sh-btn--ghost sh-btn--sm" href="${npm}">npm</a>
      <label class="intro__theme">Theme
        <span class="sh-select-wrap"><select class="sh-input" id="theme-picker">
          <option value="">Ocean (default)</option>
${themes.map((t) => `          <option value="${t}">${t[0].toUpperCase() + t.slice(1)}</option>`).join("\n")}
        </select></span>
      </label>
    </div>
  </div>
</header>
<div id="root"></div>
<script>
  // swap in a theme generated by stylhero-theme (see playground/themes/*.json)
  (function () {
    var link = document.getElementById("sh-theme");
    var picker = document.getElementById("theme-picker");
    function use(id) {
      if (id) { link.href = "themes/" + id + ".css"; link.disabled = false; } else { link.disabled = true; link.removeAttribute("href"); }
      picker.value = id;
      try { localStorage.setItem("stylhero-demo-theme", id); } catch (e) {}
    }
    var saved = "";
    try { saved = localStorage.getItem("stylhero-demo-theme") || ""; } catch (e) {}
    if (saved && picker.querySelector('option[value="' + saved + '"]')) use(saved);
    picker.addEventListener("change", function () { use(picker.value); });
  })();
</script>
<script src="demo.js"></script>
</body>
</html>
`,
);

console.log(`site: wrote ${out}`);
