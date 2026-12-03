// Opens every component page of the built site (web and React Native) in headless
// Chrome and checks that its live example renders with no errors (web pages; the
// native ones show code), that pages fit a phone screen, and that axe finds no
// WCAG 2.1 A/AA problems in light or dark mode.
//   npm run site && node docs/check.mjs [--shots]   (part of npm run test:docs)
import puppeteer from "puppeteer-core";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ui = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(ui, "site");
const shots = process.argv.includes("--shots");
const shotDir = join(ui, "playground", "screenshots", "docs");
if (shots) await mkdir(shotDir, { recursive: true });

const axeSource = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
// Runs axe on the page; returns one line per problem: rule, impact, and the elements it hit.
const axe = async (mode) => {
  await page.evaluate((m) => {
    // colors transition for 0.15s; measure the final colors, not a mix of the two themes
    if (!document.getElementById("no-transitions")) document.head.insertAdjacentHTML("beforeend", '<style id="no-transitions">*, *::before, *::after { transition: none !important; }</style>');
    document.documentElement.dataset.theme = m;
  }, mode);
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: axeSource });
  const violations = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"], resultTypes: ["violations"] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, targets: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) }));
  });
  return violations.map((v) => `axe (${mode}) ${v.id} [${v.impact}]: ${v.help} — ${v.targets.join(", ")}`);
};

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--allow-file-access-from-files", ...(process.env.CI ? ["--no-sandbox"] : [])],
});
const page = await browser.newPage();
let problems = [];
page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
page.on("console", (m) => { if (m.type() === "error") problems.push(`console: ${m.text()}`); });
// pages load Google Fonts; nothing else should hit the network
page.on("requestfailed", (r) => { if (!r.url().startsWith("https://fonts.")) problems.push(`failed: ${r.url()}`); });

const files = ["components", "native"].flatMap((d) => readdirSync(join(site, d)).filter((f) => f.endsWith(".html")).sort().map((f) => `${d}/${f}`));
let failed = 0;
const fail = (file, msg) => { failed++; console.log(`FAIL  ${file}: ${msg}`); };

for (const file of files) {
  problems = [];
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(pathToFileURL(join(site, file)).href, { waitUntil: "load" });
  const live = !!(await page.$("#example-root"));
  if (!file.endsWith("/index.html") && live) {
    const result = await page.waitForFunction(() => {
      const m = document.getElementById("example-root");
      return m?.dataset.ready && m.childElementCount ? true : null;
    }, { timeout: 5000 }).then(() => null, () => "the example never rendered");
    if (result) fail(file, result);
    const bad = await page.$eval("#example-root", (m) => (m.textContent.includes("This example failed") || m.textContent.includes("No example for") ? m.textContent.slice(0, 160) : null));
    if (bad) fail(file, bad);
  }
  if (!file.endsWith("/index.html")) {
    const rows = await page.$$eval(".docs-props tbody tr", (r) => r.length);
    const noProps = await page.$eval("#props", (h) => h.parentElement.textContent.includes("No props of its own") || h.parentElement.textContent.includes("Every <svg>") || h.parentElement.textContent.includes("svg"));
    if (!rows && !noProps) fail(file, "empty props table");
  }
  for (const mode of ["light", "dark"]) for (const p of await axe(mode)) fail(file, p);
  await page.evaluate(() => { delete document.documentElement.dataset.theme; });
  await page.setViewport({ width: 375, height: 800 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) fail(file, `${overflow}px wider than a 375px screen`);
  if (shots && /^(components\/(index|button|combobox|data-grid|date-picker|tabs)|native\/(index|slider))\.html$/.test(file)) {
    await page.screenshot({ path: join(shotDir, file.replace("/", "-").replace(".html", "-375.png")), fullPage: false });
    await page.setViewport({ width: 1280, height: 900 });
    await page.screenshot({ path: join(shotDir, file.replace("/", "-").replace(".html", "-1280.png")), fullPage: false });
  }
  for (const p of problems) fail(file, p);
}

await browser.close();
console.log(failed ? `${failed} problem(s) in ${files.length} pages` : `${files.length}/${files.length} component pages render with no errors`);
process.exit(failed ? 1 : 0);
