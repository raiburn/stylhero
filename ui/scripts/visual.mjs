// Visual regression: compares every component's live example between two builds of the
// site (e.g. main and a pull request), in light and dark, pixel by pixel.
//   node scripts/visual.mjs --base <site dir> --head <site dir> [--out visual-diff]
// Both builds are screenshotted in the same run on the same machine, so there are no
// baseline images to keep up to date and no font differences between computers.
// Writes before/after/diff PNGs of each changed example and report.md to --out,
// and exits 1 when anything changed (CI accepts it with the "visual change" label).
import puppeteer from "puppeteer-core";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const baseDir = arg("base") && resolve(arg("base"), "components");
const headDir = arg("head") && resolve(arg("head"), "components");
const out = resolve(arg("out", "visual-diff"));
if (!baseDir || !headDir) {
  console.error("usage: node scripts/visual.mjs --base <site dir> --head <site dir> [--out dir]");
  process.exit(2);
}
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const pages = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".html") && f !== "index.html") : []);
const all = [...new Set([...pages(baseDir), ...pages(headDir)])].sort();
const modes = ["light", "dark"];

// Freeze everything that moves, so two screenshots of the same build are identical.
const FREEZE = `*, *::before, *::after { transition: none !important; animation-duration: 0s !important;
  animation-delay: 0s !important; animation-iteration-count: 1 !important; caret-color: transparent !important; }`;

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--allow-file-access-from-files", "--font-render-hinting=none", ...(process.env.CI ? ["--no-sandbox"] : [])],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
// A fixed clock: examples that show "now" (a clock, today's date in a calendar) render the
// same on both sides. Timers still run; only the current time is fixed.
await page.emulateTimezone("UTC");
await page.evaluateOnNewDocument(() => {
  const NOW = Date.UTC(2026, 0, 15, 10, 30, 0);
  const Real = Date;
  class FixedDate extends Real {
    constructor(...args) { super(...(args.length ? args : [NOW])); }
    static now() { return NOW; }
  }
  globalThis.Date = FixedDate;
});

const shoot = async (dir, file, mode) => {
  const path = join(dir, file);
  if (!existsSync(path)) return null;
  await page.goto(pathToFileURL(path).href, { waitUntil: "load" });
  await page.waitForFunction(() => document.getElementById("example-root")?.dataset.ready, { timeout: 5000 }).catch(() => {});
  await page.evaluate(async (css, m) => {
    document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
    document.documentElement.dataset.theme = m;
    // examples with photos use loading="lazy"; load them all and wait until they're drawable
    const images = [...document.images];
    for (const img of images) img.loading = "eager";
    await Promise.race([
      Promise.all(images.map((img) => (img.complete && img.naturalWidth ? img.decode().catch(() => {}) : new Promise((r) => { img.addEventListener("load", () => img.decode().catch(() => {}).then(r)); img.addEventListener("error", r); })))),
      new Promise((r) => setTimeout(r, 15000)),
    ]);
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, FREEZE, mode);
  const el = await page.$(".docs-example");
  return el ? PNG.sync.read(Buffer.from(await el.screenshot({ type: "png" }))) : null;
};

const changes = [];
for (const file of all) {
  const name = file.replace(".html", "");
  for (const mode of modes) {
    const [before, after] = [await shoot(baseDir, file, mode), await shoot(headDir, file, mode)];
    const save = (png, kind) => png && writeFileSync(join(out, `${name}-${mode}-${kind}.png`), PNG.sync.write(png));
    if (!before && !after) continue;
    if (!before || !after) {
      changes.push({ name, mode, what: before ? "removed" : "new" });
      save(before, "before"); save(after, "after");
      continue;
    }
    if (before.width !== after.width || before.height !== after.height) {
      changes.push({ name, mode, what: `size ${before.width}×${before.height} → ${after.width}×${after.height}` });
      save(before, "before"); save(after, "after");
      continue;
    }
    const diff = new PNG({ width: after.width, height: after.height });
    const pixels = pixelmatch(before.data, after.data, diff.data, after.width, after.height, { threshold: 0.1 });
    if (pixels > 0) {
      changes.push({ name, mode, what: `${pixels} pixels (${((pixels / (after.width * after.height)) * 100).toFixed(2)}%)` });
      save(before, "before"); save(after, "after"); save(diff, "diff");
    }
  }
}
await browser.close();

const report = changes.length
  ? [`**${changes.length} visual change(s)** in ${new Set(changes.map((c) => c.name)).size} component(s). Before/after/diff images are in the \`visual-diff\` artifact.`, "",
     "| Component | Mode | Change |", "| --- | --- | --- |",
     ...changes.map((c) => `| ${c.name} | ${c.mode} | ${c.what} |`)].join("\n")
  : `No visual changes in ${all.length} components (light and dark).`;
writeFileSync(join(out, "report.md"), report + "\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Visual changes\n\n${report}\n`);
process.exit(changes.length ? 1 : 0);
