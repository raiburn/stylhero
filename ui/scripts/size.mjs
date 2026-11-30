// Bundle size budget. Bundles what an app would ship (minified, gzipped, React left out)
// for a few typical imports, and fails if one grows past its limit in size-budget.json.
//   npm run build && npm run size            (CI runs it on every pull request)
//   npm run size -- --update                 (after an intended growth: rewrites the limits)
// Single-component imports also prove tree-shaking: importing Button must not pull in DataGrid.
import { build } from "esbuild";
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ui = join(dirname(fileURLToPath(import.meta.url)), "..");
const budgetFile = join(ui, "size-budget.json");
const update = process.argv.includes("--update");

const entries = {
  "Everything (import * from @stylhero/ui)": `export * from "./dist/index.js";`,
  "Button": `export { Button } from "./dist/index.js";`,
  "Card + Stack + Text": `export { Card, Stack, Text } from "./dist/index.js";`,
  "Combobox": `export { Combobox } from "./dist/index.js";`,
  "DataGrid": `export { DataGrid } from "./dist/index.js";`,
  "DatePicker": `export { DatePicker } from "./dist/index.js";`,
  "Charts": `export { BarChart, LineChart, PieChart } from "./dist/index.js";`,
};
const css = {
  "CSS: tokens.css + components.css": ["styles/tokens.css", "styles/components.css"],
};

const gz = (s) => gzipSync(s, { level: 9 }).length;
const sizes = {};
for (const [name, contents] of Object.entries(entries)) {
  const out = await build({
    stdin: { contents, resolveDir: ui, loader: "js" },
    bundle: true, minify: true, write: false, format: "esm", platform: "browser",
    external: ["react", "react-dom", "react/jsx-runtime"],
    logLevel: "silent",
  });
  sizes[name] = gz(out.outputFiles[0].contents);
}
for (const [name, files] of Object.entries(css)) sizes[name] = gz(files.map((f) => readFileSync(join(ui, f))).join("\n"));

const kb = (n) => `${(n / 1024).toFixed(1)} kB`;
let budget = {};
try { budget = JSON.parse(readFileSync(budgetFile, "utf8")); } catch {}

if (update) {
  // 10% headroom over today's size, rounded up to 0.5 kB
  const next = Object.fromEntries(Object.entries(sizes).map(([k, v]) => [k, Math.ceil((v * 1.1) / 512) * 512]));
  writeFileSync(budgetFile, JSON.stringify(next, null, 2) + "\n");
  console.log(`wrote ${budgetFile}`);
}

const rows = Object.entries(sizes).map(([name, size]) => {
  const limit = update ? Math.ceil((size * 1.1) / 512) * 512 : budget[name];
  const status = limit === undefined ? "no limit" : size <= limit ? "ok" : "OVER";
  return { name, size, limit, status };
});
const table = [
  "| Import (minified + gzip, without React) | Size | Limit | |",
  "| --- | ---: | ---: | --- |",
  ...rows.map((r) => `| ${r.name} | ${kb(r.size)} | ${r.limit ? kb(r.limit) : "–"} | ${r.status === "ok" ? "✅" : r.status === "OVER" ? "❌ over" : "⚠️ add a limit"} |`),
].join("\n");
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Bundle size\n\n${table}\n`);

const bad = rows.filter((r) => r.status !== "ok");
if (bad.length) {
  console.error(`\n${bad.map((r) => r.name).join(", ")}: over the limit or missing from size-budget.json.`);
  console.error("If the growth is intended, run `npm run size -- --update` and commit size-budget.json.");
  process.exit(1);
}
