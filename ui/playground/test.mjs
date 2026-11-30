import puppeteer from "puppeteer-core";
// Clicks, types and tabs through the playground in headless Chrome and checks each component behaves.
// npm test   (set CHROME_PATH if Chrome is not in the default Windows location)
import { fileURLToPath } from "node:url";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { mergeTheme, themeCss } from "../theme/theme.mjs";
import { createRequire } from "node:module";

const url = "file:///" + fileURLToPath(new URL("./index.html", import.meta.url)).replace(/\\/g, "/");
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--allow-file-access-from-files", ...(process.env.CI ? ["--no-sandbox"] : [])] });
const page = await browser.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(m.type() + ": " + m.text()); });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
await page.setViewport({ width: 1280, height: 900 });
await page.goto(url, { waitUntil: "networkidle0" });

const shots = fileURLToPath(new URL("./screenshots/", import.meta.url));
mkdirSync(shots, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const events = () => page.evaluate(() => window.events.slice());
const center = (sel) => page.$eval(sel, (e) => e.scrollIntoView({ block: "center" }));
const active = () => page.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName);

await page.screenshot({ path: shots + "light.png", fullPage: true });

// axe: no WCAG 2.1 A/AA problems on the whole playground, light and dark (transitions off so colors are final)
await page.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") });
await page.evaluate(() => document.head.insertAdjacentHTML("beforeend", '<style id="no-transitions">*, *::before, *::after { transition: none !important; }</style>'));
for (const mode of ["light", "dark"]) {
  const found = await page.evaluate(async (m) => {
    document.documentElement.dataset.theme = m;
    const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"], resultTypes: ["violations"] });
    return r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(", ")}`);
  }, mode);
  check(`axe finds no WCAG 2.1 A/AA problems on the playground (${mode})`, !found.length, found.join(" | "));
}
await page.evaluate(() => { delete document.documentElement.dataset.theme; document.getElementById("no-transitions").remove(); });

// Tooltip
await page.hover("#help"); await wait(450);
const tip = await page.$eval(".sh-tooltip", (e) => e.textContent).catch(() => null);
const described = await page.$eval("#help", (e) => !!e.getAttribute("aria-describedby"));
check("Tooltip shows on hover and is linked by aria-describedby", tip === "Help" && described, `text=${tip}`);
await page.mouse.move(600, 600); await wait(100);
check("Tooltip hides on leave", !(await page.$(".sh-tooltip")));
await page.focus("#help"); await wait(50);
check("Tooltip shows on keyboard focus", !!(await page.$(".sh-tooltip")));
await page.keyboard.press("Escape"); await wait(50);
check("Tooltip closes on Esc", !(await page.$(".sh-tooltip")));

// Menu
await page.click("#menu"); await wait(100);
check("Menu opens on click", !!(await page.$('.sh-menu[role="menu"]')));
await page.screenshot({ path: shots + "menu.png", clip: { x: 760, y: 60, width: 520, height: 360 } });
await page.keyboard.press("ArrowDown"); await wait(30);
await page.keyboard.press("ArrowDown"); await wait(30);
const a1 = await active();
await page.keyboard.press("ArrowDown"); await wait(30);
const a2 = await active();
check("Menu arrow keys move focus and skip disabled items", a1.startsWith("Import") && a2.startsWith("Delete"), `${a1} -> ${a2}`);
await page.keyboard.press("Escape"); await wait(80);
check("Menu Esc closes and returns focus to trigger", !(await page.$(".sh-menu")) && (await active()) === "More actions");
await page.keyboard.press("Enter"); await wait(100);
const first = await active();
await page.keyboard.press("Enter"); await wait(80);
check("Menu: Enter opens with first item focused, Enter selects", first.startsWith("Export") && (await events()).includes("export") && !(await page.$(".sh-menu")), first);
await page.click("#menu"); await wait(80);
await page.keyboard.type("d"); await wait(80);
check("Menu typeahead jumps to matching item", (await active()).startsWith("Delete"), await active());
await page.mouse.click(20, 800); await wait(80);
check("Menu closes on outside click", !(await page.$(".sh-menu")));

// Combobox
await page.click("#city"); await wait(80);
const all = await page.$$eval(".sh-listbox__option", (o) => o.length);
await page.type("#city", "no"); await wait(80);
const filtered = await page.$$eval(".sh-listbox__option", (o) => o.map((x) => x.textContent));
await page.screenshot({ path: shots + "combo.png", clip: { x: 0, y: 330, width: 700, height: 360 } });
await page.keyboard.press("Enter"); await wait(80);
const val = await page.$eval("#city", (e) => e.value);
check("Combobox opens with all options, filters as you type", all === 6 && filtered.length === 1 && filtered[0] === "Nogales", `${all} -> ${filtered.join("|")}`);
check("Combobox Enter picks the highlighted option", val === "Nogales" && (await events()).includes("city:Nogales"), val);
check("Combobox has listbox roles", await page.$eval("#city", (e) => e.getAttribute("role") === "combobox"));
await page.click("#city"); await wait(80);
await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); await wait(30);
const activeDesc = await page.$eval("#city", (e) => e.getAttribute("aria-activedescendant"));
check("Combobox arrow keys set aria-activedescendant (focus stays in input)", !!activeDesc && (await active()) === "INPUT", activeDesc);
await page.keyboard.press("Escape"); await wait(50);
check("Combobox Esc closes and keeps the value", !(await page.$(".sh-listbox")) && (await page.$eval("#city", (e) => e.value)) === "Nogales");

// Rating
const stars = await page.$$('#root .sh-rating label');
await stars[4].click(); await wait(30);
await page.keyboard.press("ArrowLeft"); await wait(30);
const ev = await events();
check("Rating click and arrow keys", ev.includes("rating:5") && ev.includes("rating:4"), ev.filter((e) => e.startsWith("rating")).join(","));
check("Rating passes HTML attributes to its root", await page.$eval("#rating", (e) => e.matches(".sh-rating[role=radiogroup]")).catch(() => false));

// Chips
await page.click('.sh-chip__remove[aria-label="Remove Coffee"]'); await wait(30);
const chipText = await page.$$eval(".sh-chip", (c) => c.map((x) => x.textContent));
check("Chip remove", !chipText.includes("Coffee"), chipText.join("|"));
await page.click('button.sh-chip__main[aria-pressed]'); await wait(30);
check("Filter chip toggles aria-pressed", (await page.$eval("button.sh-chip__main[aria-pressed]", (b) => b.getAttribute("aria-pressed"))) === "false");

// Slider
await page.focus(".sh-slider"); await page.keyboard.press("ArrowRight"); await wait(30);
check("Slider keyboard updates shown value", (await page.$eval(".sh-slider__label output", (o) => o.textContent)) === "3");

// Toggle group
const tg = await page.$$(".sh-toggle-group__item");
await tg[1].click(); await wait(30);
check("ToggleGroup single select", (await page.$eval(".sh-toggle-group", (g) => [...g.querySelectorAll(".sh-toggle-group__item")].map((x) => x.getAttribute("aria-pressed")).join())) === "false,true");

// Tabs (existing component)
const tabs = await page.$$('[role="tab"]');
await tabs[0].click(); await page.keyboard.press("ArrowRight"); await wait(30);
const sel = await page.$eval('[role="tab"][aria-selected="true"]', (t) => t.textContent);
const panel = await page.$eval('[role="tabpanel"]:not([hidden])', (p) => p.textContent);
await page.keyboard.press("End"); await wait(30);
const end = await page.$eval('[role="tab"][aria-selected="true"]', (t) => t.textContent);
check("Tabs arrow keys and End", sel === "Week" && panel.includes("84") && end === "Month", `${sel}/${end}`);

// Pagination
await page.click('.sh-pagination__item[aria-label="Next page"]'); await wait(30);
check("Pagination next", (await page.$eval('.sh-pagination__item[aria-current="page"]', (b) => b.textContent)) === "7");

// Accordion single
await page.click(".sh-accordion__item:nth-child(2) summary"); await wait(50);
const openState = await page.$$eval(".sh-accordion__item", (d) => d.map((x) => x.open).join());
check("Accordion single keeps one open", openState === "false,true", openState);

// HTML attributes reach each component's root element
const roots = await page.$$eval("[data-attrs]", (els) => Object.fromEntries(els.map((e) => [e.dataset.attrs, `${e.tagName.toLowerCase()}.${e.getAttribute("class")}`])));
const want = { chip: "span.sh-chip", ring: "div.sh-ring", stepper: "ol.sh-stepper", tabs: "div.sh-tabs", dialog: "dialog.sh-dialog", chart: "figure.sh-chart", sparkline: "svg.sh-sparkline", grid: "div.sh-grid-table" };
const wrong = Object.entries(want).filter(([k, v]) => !roots[k]?.startsWith(v)).map(([k]) => `${k}=${roots[k] ?? "missing"}`);
check("HTML attributes reach the root of Chip, ProgressCircle, Stepper, Tabs, Dialog, charts and DataGrid", !wrong.length, wrong.join(" "));
const ringStyle = await page.$eval('[data-attrs="ring"]', (e) => `${e.style.width} ${e.style.flexShrink}`);
check("A caller's style merges with the component's own", ringStyle === "64px 0", ringStyle);

// Dialog (existing component)
await page.click("#open-dialog"); await wait(100);
check("Dialog opens as modal", await page.$eval(".sh-dialog", (d) => d.open && d.matches(":modal")));
await page.screenshot({ path: shots + "dialog.png" });
await page.keyboard.press("Escape"); await wait(80);
check("Dialog Esc closes", !(await page.$eval(".sh-dialog", (d) => d.open)));
await page.click("#open-dialog"); await wait(100);
await page.mouse.click(10, 10); await wait(80);
check("Dialog backdrop click closes", !(await page.$eval(".sh-dialog", (d) => d.open)));
check("Dialog runs a caller's onClick and still closes on backdrop click", (await events()).includes("dialog-click"));
await page.click("#open-dialog"); await wait(100);
await page.mouse.click(640, 450); await wait(80);
check("Dialog click inside stays open", await page.$eval(".sh-dialog", (d) => d.open));
await page.keyboard.press("Escape"); await wait(80);

// Drawer
await page.click("#open-drawer"); await wait(300);
check("Drawer opens", await page.$eval(".sh-drawer", (d) => d.open));
await page.screenshot({ path: shots + "drawer.png" });
await page.mouse.click(1200, 400); await wait(80);
check("Drawer backdrop click closes", !(await page.$eval(".sh-drawer", (d) => d.open)));

// Toast (existing component)
await page.click("#toast"); await wait(80);
check("Toast appears", (await page.$eval(".sh-toast", (t) => t.textContent).catch(() => "")) === "Stamp added");

// Popover
await page.click("#pop"); await wait(120);
const inPop = await page.evaluate(() => !!document.activeElement?.closest(".sh-popover"));
check("Popover opens and moves focus inside", !!(await page.$(".sh-popover")) && inPop);
await page.keyboard.press("Escape"); await wait(80);
check("Popover Esc closes", !(await page.$(".sh-popover")));

// List row click
await center(".sh-list__item:nth-child(2) button");
await page.click(".sh-list__item:nth-child(2) button"); await wait(30);
check("ListItem onClick", (await events()).includes("luis"));

await wait(4200);
check("Toast auto-dismisses after 4s", !(await page.$(".sh-toast")));

// ---------- v0.3 components (inside #more) ----------
const M = "#more ";
const text = (sel) => page.$eval(sel, (e) => e.textContent.trim()).catch(() => null);

// Combobox multiple
await center("#tags"); await page.click("#tags"); await page.type("#tags", "bak"); await wait(60);
await page.keyboard.press("Enter"); await wait(60);
const tagsNow = await page.$$eval(M + ".sh-combobox__tag", (t) => t.map((x) => x.textContent));
const stillOpen = !!(await page.$(".sh-listbox[aria-multiselectable]"));
await page.keyboard.press("Backspace"); await wait(40);
const afterBack = await page.$$eval(M + ".sh-combobox__tag", (t) => t.map((x) => x.textContent));
await page.keyboard.press("Escape"); await wait(40);
check("Combobox multiple: Enter adds a chip and stays open, Backspace removes the last", tagsNow.join() === "Coffee,Bakery" && stillOpen && afterBack.join() === "Coffee", `${tagsNow} -> ${afterBack}`);

// NumberInput
await center("#qty"); await page.focus("#qty");
for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowUp");
await wait(30);
check("NumberInput arrow keys step and clamp to max", (await page.$eval("#qty", (e) => e.value)) === "5" && (await page.$eval('#more button[aria-label="Increase"]', (b) => b.disabled)));

// CheckboxGroup select all
const mixed = await page.$eval(M + "fieldset:nth-of-type(2) input", (i) => i.indeterminate).catch(() => null);
const selAll = await page.$$(M + ".sh-fieldset input[type=checkbox]");
await selAll[0].click(); await wait(30);
const allOn = await page.$$eval(M + ".sh-fieldset input[type=checkbox]", (i) => i.every((x) => x.checked));
check("CheckboxGroup select-all is mixed, then checks everything", mixed === true && allOn, `mixed=${mixed}`);

// Textarea autoResize
const h0 = await page.$eval("#auto", (e) => e.offsetHeight);
await page.type("#auto", "one\ntwo\nthree\nfour"); await wait(30);
const h1 = await page.$eval("#auto", (e) => e.offsetHeight);
check("Textarea autoResize grows with content", h1 > h0 + 40, `${h0} -> ${h1}`);

// Loading button
await page.click("#save"); await wait(30);
check("Button loading is busy and disabled", await page.$eval("#save", (b) => b.disabled && b.getAttribute("aria-busy") === "true" && !!b.querySelector(".sh-spinner")));

// DatePicker
await center("#date"); await page.click("#date"); await wait(120);
const dayFocused = await page.evaluate(() => document.activeElement?.classList.contains("sh-calendar__day"));
await page.keyboard.press("ArrowRight"); await wait(30);
if (await page.evaluate(() => document.activeElement.disabled)) { await page.keyboard.press("ArrowRight"); await wait(30); }
const focusedLabel = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
await page.keyboard.press("Enter"); await wait(80);
const dateText = await text("#date");
check("DatePicker opens with a day focused, arrows move, Enter picks and closes", dayFocused && !(await page.$(".sh-date-popover")) && dateText !== "Pick a date" && (await events()).some((e) => e.startsWith("date:")), `${focusedLabel} -> ${dateText}`);
check("DatePicker returns focus to the field", (await page.evaluate(() => document.activeElement?.id)) === "date");
await page.click("#date"); await wait(100);
await page.keyboard.press("PageDown"); await wait(40);
const month2 = await text(".sh-date-popover .sh-calendar__title");
check("Calendar keeps focus on a day after changing month", await page.evaluate(() => document.activeElement?.classList.contains("sh-calendar__day")));
const sundayDisabled = await page.$$eval(".sh-date-popover .sh-calendar__grid tbody tr", (rows) => rows.every((r) => r.children[0].querySelector("button").disabled));
await page.keyboard.press("Escape"); await wait(60);
check("Calendar PageDown changes month; Sundays disabled; Esc closes", !!month2 && sundayDisabled && !(await page.$(".sh-date-popover")), month2);
await page.click("#date"); await wait(100);
await page.keyboard.press("Home"); await wait(40);
const homeFocus = await page.evaluate(() => { const a = document.activeElement; return a?.classList.contains("sh-calendar__day") && !a.disabled ? a.getAttribute("aria-label") : null; });
await page.keyboard.press("Escape"); await wait(60);
check("Calendar keys skip disabled days instead of losing focus", !!homeFocus, homeFocus);

// DateRangePicker preset
await page.click("#range"); await wait(100);
await page.$$eval(".sh-date-range__presets button", (b) => b[0].click()); await wait(60);
check("DateRangePicker preset fills a range", /–|-/.test(await text("#range")) && !(await page.$(".sh-date-popover")), await text("#range"));

// TimePicker
await center("#time"); await page.click("#time"); await page.type("#time", "8:30"); await wait(60);
await page.keyboard.press("Enter"); await wait(40);
check("TimePicker filters and picks", /8:30/.test(await page.$eval("#time", (e) => e.value)), await page.$eval("#time", (e) => e.value));

// DataGrid
const grid = M + '[data-attrs="grid"] ';
const bodyRows = () => page.$$eval(grid + "tbody tr", (r) => r.length);
await center(grid);
await page.type(grid + ".sh-grid-table__search input", "nog"); await wait(60);
const nogRows = await bodyRows();
await page.$eval(grid + ".sh-grid-table__search input", (i) => { i.select(); });
await page.keyboard.press("Backspace"); await wait(60);
check("DataGrid search filters rows", nogRows === 3, `${nogRows} rows`);
const sortBtn = await page.$$(grid + "th .sh-grid-table__sort");
await sortBtn[2].click(); await wait(40);
const asc = await page.$$eval(grid + "tbody tr td:nth-child(4)", (c) => c.map((x) => +x.textContent));
await sortBtn[2].click(); await wait(40);
const desc = await page.$$eval(grid + "tbody tr td:nth-child(4)", (c) => c.map((x) => +x.textContent));
const ariaSort = await page.$eval(grid + "th:nth-child(4)", (t) => t.getAttribute("aria-sort"));
check("DataGrid sorts asc then desc with aria-sort", asc[0] <= asc[asc.length - 1] && desc[0] >= desc[desc.length - 1] && ariaSort === "descending", `${asc} / ${desc}`);
await page.click(grid + "thead .sh-grid-table__check input"); await wait(40);
check("DataGrid select-all selects the page", (await text(grid + ".sh-grid-table__selected")) === "5 selected" && (await events()).includes("sel:5"));
const pg1 = await text(grid + ".sh-grid-table__range");
await page.click(grid + '.sh-pagination__item[aria-label="Next page"]'); await wait(40);
check("DataGrid paginates", pg1 === "1–5 of 12" && (await text(grid + ".sh-grid-table__range")) === "6–10 of 12", pg1);
await page.$$eval(grid + ".sh-grid-table__actions button", (b) => b.find((x) => x.textContent === "Columns").click()); await wait(120);
await page.$$eval(".sh-popover .sh-check", (l) => l.find((x) => x.textContent === "City").querySelector("input").click()); await wait(40);
const headers = await page.$$eval(grid + "thead th", (t) => t.map((x) => x.textContent.trim()).filter(Boolean));
await page.keyboard.press("Escape"); await wait(60);
check("DataGrid Columns hides a column", !headers.includes("City") && headers.includes("Name"), headers.join("|"));

// Combobox with loadOptions (playground's fake API: 1-letter queries take 700ms, longer ones 150ms)
const loads = async () => (await events()).filter((e) => e.startsWith("load:"));
const optionTexts = () => page.$$eval(".sh-listbox [role=option]", (o) => o.map((x) => x.textContent));
const listText = () => page.$eval(".sh-listbox", (l) => l.textContent).catch(() => null);
const liveText = () => page.$eval("#remote-city", (i) => i.closest(".sh-field").querySelector('[role="status"]').textContent);
await center("#remote-city");
await page.evaluate(() => { window.events.length = 0; });
await page.focus("#remote-city");
await page.keyboard.type("her"); await wait(80);
const whileLoading = { list: await listText(), busy: await page.$eval(".sh-listbox", (l) => l.getAttribute("aria-busy")), live: await liveText() };
await wait(500);
const herLoads = await loads();
const herOptions = await optionTexts();
check("Combobox loadOptions: waits for typing to pause, shows loading, then the results",
  herLoads.join() === "load:her" && /Loading/.test(whileLoading.list) && whileLoading.busy === "true" && herOptions.length === 1 && herOptions[0].startsWith("Hermosillo"),
  `${herLoads} | ${JSON.stringify(whileLoading)} | ${herOptions}`);
check("Combobox loadOptions: the status is announced", (await liveText()) === "1 option" && /Loading/.test(whileLoading.live), await liveText());
await page.keyboard.press("Enter"); await wait(80);
check("Combobox loadOptions: Enter picks, the input shows the label", (await events()).includes("remote:hermosillo") && (await page.$eval("#remote-city", (i) => i.value)) === "Hermosillo");

// a slow answer for "n" must not replace the newer answer for "no"
await page.$eval("#remote-city", (i) => i.select());
await page.keyboard.type("n"); await wait(350); // the "n" request is now in flight (700ms)
await page.keyboard.type("o"); await wait(1100);
const noOptions = await optionTexts();
const raceEvents = await events();
check("Combobox loadOptions: an out-of-date request is aborted and its answer ignored",
  raceEvents.includes("load:n") && raceEvents.includes("abort:n") && noOptions.length > 0 && noOptions.every((t) => t.toLowerCase().includes("no")),
  noOptions.join("|"));
await page.keyboard.press("Escape"); await wait(80);
check("Combobox loadOptions: the picked label stays after other results load", (await page.$eval("#remote-city", (i) => i.value)) === "Hermosillo", await page.$eval("#remote-city", (i) => i.value));

await page.$eval("#remote-city", (i) => i.select());
await page.keyboard.type("fail"); await wait(500);
check("Combobox loadOptions: a failed load shows an error", /Couldn't load options/.test(await listText()), await listText());
await page.keyboard.press("Escape"); await wait(60);

// DataGrid virtualize: 10,000 rows, only the visible ones in the DOM
const big = "#big-grid ";
const wrap = big + ".sh-table-wrap";
const rendered = () => page.$$eval(big + "tbody tr[aria-rowindex]", (r) => r.map((x) => ({ i: +x.getAttribute("aria-rowindex"), first: x.children[1].textContent })));
await center(big);
const r0 = await rendered();
const geo = await page.$eval(wrap, (w) => ({ scroll: w.scrollHeight, client: w.clientHeight, count: w.querySelector("table").getAttribute("aria-rowcount") }));
check("DataGrid virtualize: 10,000 rows, only the visible ones rendered", r0.length > 5 && r0.length < 50 && geo.count === "10001" && geo.scroll > 300000 && r0[0].i === 2,
  `${r0.length} rows in the DOM, scrollHeight ${geo.scroll}`);
await page.$eval(wrap, (w) => { w.scrollTop = w.scrollHeight; }); await wait(120);
const rEnd = await rendered();
const lastRow = await page.$eval(wrap, (w) => {
  const rows = [...w.querySelectorAll("tbody tr[aria-rowindex]")];
  const last = rows[rows.length - 1];
  const a = last.getBoundingClientRect(), b = w.getBoundingClientRect();
  return { text: last.children[1].textContent, visible: a.bottom <= b.bottom + 1 && a.top >= b.top };
});
check("DataGrid virtualize: scrolling to the end shows the last row", rEnd.length < 50 && rEnd[rEnd.length - 1].i === 10001 && lastRow.text === "Order 10000" && lastRow.visible,
  `${JSON.stringify(lastRow)}, ${rEnd.length} rows`);
await page.$eval(wrap, (w) => { w.scrollTop = 200000; }); await wait(120);
const rMid = await rendered();
const midOk = await page.$eval(wrap, (w) => {
  const b = w.getBoundingClientRect();
  const rows = [...w.querySelectorAll("tbody tr[aria-rowindex]")].filter((r) => { const a = r.getBoundingClientRect(); return a.bottom > b.top + 40 && a.top < b.bottom; });
  return rows.length > 3 && rows.every((r, i, all) => i === 0 || +r.getAttribute("aria-rowindex") === +all[i - 1].getAttribute("aria-rowindex") + 1);
});
check("DataGrid virtualize: the middle of the list fills the view with consecutive rows", midOk && rMid[0].i > 3000, `first ${rMid[0].i}`);
const sortTotal = await page.$$(big + "th .sh-grid-table__sort");
await sortTotal[4].click(); await sortTotal[4].click(); await wait(100);
await page.$eval(wrap, (w) => { w.scrollTop = 0; }); await wait(100);
const topTotal = await page.$eval(big + "tbody tr[aria-rowindex] td:nth-child(6)", (t) => t.textContent);
const maxTotal = await page.evaluate(() => "$" + Math.max(...Array.from({ length: 10000 }, (_, i) => 40 + ((i * 7919) % 4960))).toLocaleString("en-US"));
check("DataGrid virtualize: sorting covers every row, not just the rendered ones", topTotal === maxTotal, `${topTotal} vs ${maxTotal}`);
const t0 = Date.now();
await page.click(big + "thead .sh-grid-table__check input"); await wait(50);
const selMs = Date.now() - t0;
check("DataGrid virtualize: select all selects all 10,000 rows", (await text(big + ".sh-grid-table__selected")) === "10000 selected" && (await events()).includes("bigsel:10000"), `${selMs}ms`);
await page.type(big + ".sh-grid-table__search input", "order 999"); await wait(150);
const found = await rendered();
check("DataGrid virtualize: search filters all rows and returns to the top", found.length === 11 && found[0].i === 2 && (await page.$eval(wrap, (w) => w.scrollTop)) === 0, `${found.length} rows`);

// TreeView keyboard
await center(M + '[role="tree"]');
await page.focus(M + '[role="treeitem"][tabindex="0"]');
await page.keyboard.press("ArrowDown"); await wait(20);
const t1 = await page.evaluate(() => document.activeElement.querySelector(".sh-tree__label").textContent);
await page.keyboard.press("ArrowRight"); await wait(20);
const expandedNow = await page.evaluate(() => document.activeElement.getAttribute("aria-expanded"));
await page.keyboard.press("ArrowDown"); await wait(20);
const t2 = await page.evaluate(() => document.activeElement.querySelector(".sh-tree__label").textContent);
await page.keyboard.press("ArrowLeft"); await wait(20);
const t3 = await page.evaluate(() => document.activeElement.querySelector(".sh-tree__label").textContent);
await page.keyboard.press(" "); await wait(20);
check("TreeView arrows move, Right expands, Left goes to parent, Space selects", t1 === "Hermosillo" && expandedNow === "true" && t2 === "Centro" && t3 === "Hermosillo" && (await events()).includes("tree:hmo"), `${t1} ${expandedNow} ${t2} ${t3}`);

// TransferList
const panes = () => page.$$eval(M + ".sh-transfer__list", (l) => l.map((x) => x.children.length).join("/"));
const p0 = await panes();
await page.$$eval(M + ".sh-transfer__list:first-of-type .sh-check", (l) => l.find((x) => x.textContent === "Mocha").querySelector("input").click());
await page.click('#more button[aria-label="Move selected right"]'); await wait(40);
check("TransferList moves checked items", p0 === "3/1" && (await panes()) === "2/2", `${p0} -> ${await panes()}`);

// Alerts, snackbar, backdrop, modal
await center("#closable"); await page.click("#closable .sh-alert__close"); await wait(40);
check("Alert onClose removes it", !(await page.$("#closable")));
await page.click("#snack"); await wait(80);
const snackText = await text(".sh-toast .sh-toast__body");
await page.click(".sh-toast__action"); await wait(60);
check("Snackbar shows; its action runs and closes it", snackText === "Customer archived" && (await events()).includes("undo") && !(await page.$(".sh-toast")), snackText);
await page.click("#busy"); await wait(80);
const busyOpen = await page.$eval(".sh-backdrop", (d) => d.open && d.matches(":modal"));
await page.screenshot({ path: shots + "backdrop.png" });
await wait(700);
check("Backdrop blocks the page, then closes", busyOpen && !(await page.$eval(".sh-backdrop", (d) => d.open)));
await page.click("#modal"); await wait(80);
const modalOpen = await page.$eval(".sh-modal", (d) => d.open);
await page.keyboard.press("Escape"); await wait(60);
check("Modal opens and Esc closes", modalOpen && !(await page.$eval(".sh-modal", (d) => d.open)));

// SpeedDial
await center(M + ".sh-speed-dial__main");
await page.click(M + ".sh-speed-dial__main"); await wait(60);
const dialOpen = await page.$eval(M + ".sh-speed-dial__main", (b) => b.getAttribute("aria-expanded"));
const dialVisible = await page.$eval(M + ".sh-speed-dial__actions", (u) => !u.hidden);
await page.screenshot({ path: shots + "speeddial.png", clip: await page.$eval(M + ".sh-speed-dial", (e) => { const r = e.getBoundingClientRect(); return { x: r.x - 160, y: r.y - 10, width: 240, height: r.height + 20 }; }) });
await page.keyboard.press("Escape"); await wait(40);
const dialFocus = await active();
await page.click(M + ".sh-speed-dial__main"); await wait(60);
await page.click('#more .sh-speed-dial__actions button[aria-label="Schedule"]'); await wait(40);
check("SpeedDial opens, Esc closes with focus back, action runs", dialOpen === "true" && dialVisible && dialFocus === "Quick actions" && (await events()).includes("dial:schedule"), dialFocus);

// BottomNav, MobileStepper, Tabs variants, Collapse, CountBadge
await page.$$eval(M + ".sh-bottom-nav__item", (b) => b[2].click()); await wait(30);
check("BottomNav marks the active item", (await page.$eval(M + '.sh-bottom-nav__item[aria-current="page"]', (b) => b.textContent)).includes("Rewards"));
await page.click("#next"); await wait(30);
check("MobileStepper advances", (await page.$$eval(M + ".sh-mobile-stepper__dot", (d) => d.findIndex((x) => x.classList.contains("sh-mobile-stepper__dot--on")))) === 2);
await page.focus(M + '.sh-tabs--pills [role="tab"][aria-selected="true"]'); await page.keyboard.press("End"); await wait(30);
check("Tabs skip disabled tabs", (await page.$eval(M + '.sh-tabs--pills [role="tab"][aria-selected="true"]', (t) => t.textContent)) === "Week");
await page.focus(M + '.sh-tabs--vertical [role="tab"][aria-selected="true"]'); await page.keyboard.press("ArrowDown"); await wait(30);
check("Vertical tabs use Up/Down", (await page.$eval(M + '.sh-tabs--vertical [role="tab"][aria-selected="true"]', (t) => t.textContent)) === "Cards");
await center("#collapse"); await page.click("#collapse"); await wait(350);
const collH = await page.$eval("#collapsed-text", (e) => e.closest(".sh-transition").getBoundingClientRect().height);
check("Collapse expands to its content height", collH > 30, `${collH}px`);
check("CountBadge caps at 99+", (await page.$$eval(M + ".sh-count-badge__badge", (b) => b.map((x) => x.textContent))).includes("99+"));

// Charts
await center(M + ".sh-chart");
const band = await page.$eval(M + ".sh-chart .sh-chart__canvas", (c) => { const r = c.getBoundingClientRect(); return { x: r.x + 90, y: r.y + 120 }; });
await page.mouse.move(band.x, band.y); await wait(60);
const tipText = await text(M + ".sh-chart__tooltip");
await page.screenshot({ path: shots + "charts.png", clip: await page.$eval(M + ".sh-chart", (e) => { const r = e.closest(".sh-card").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }) });
check("BarChart hover shows a tooltip with both series", !!tipText && tipText.includes("New") && tipText.includes("Returning"), tipText);
await page.mouse.move(5, 5);
await page.$eval(M + ".sh-chart .sh-chart__toggle", (b) => b.click()); await wait(40);
check("Chart 'Show as table' shows the data", (await page.$$eval(M + ".sh-chart .sh-chart__table tbody tr", (r) => r.length)) === 7);
await page.$eval(M + ".sh-chart .sh-chart__toggle", (b) => b.click()); await wait(40);
await center(M + ".sh-pie");
await page.hover(M + ".sh-pie .sh-chart__legend li:nth-child(2)"); await wait(40);
check("PieChart legend hover highlights the slice", /26%/.test(await text(M + ".sh-pie__center")), await text(M + ".sh-pie__center"));

// Fixes from adopting Stylhero in BuildMyRig
await center("#choices-card");
check("Card titleAs renders the chosen heading level", (await page.$eval("#choices-card .sh-card__title", (e) => e.tagName)) === "H2");
check("ChoiceCard is a real radio with its label as the accessible name",
  await page.$eval("#res-1440", (e) => e.type === "radio" && e.labels[0].textContent.includes("1440p")));
await page.click('label:has(#res-1440)'); await wait(30);
check("ChoiceCard: clicking the card checks its radio", await page.$eval("#res-1440", (e) => e.checked) && !(await page.$eval("#res-1080", (e) => e.checked)));
await page.focus("#res-1440"); await page.keyboard.press("ArrowUp"); await wait(30);
check("ChoiceCard: arrow keys move through the radio group", await page.$eval("#res-1080", (e) => e.checked));
await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); await wait(30);
check("ChoiceCard: disabled options are skipped and can't be checked", !(await page.$eval("#res-4k", (e) => e.checked)));
await page.mouse.move(5, 5); await wait(200);
const checkedLook = await page.$eval('label:has(#res-1080)', (e) => getComputedStyle(e).backgroundColor);
const plainLook = await page.$eval('label:has(#res-1440)', (e) => getComputedStyle(e).backgroundColor);
check("ChoiceCard: the checked card looks different", checkedLook !== plainLook, `${checkedLook} vs ${plainLook}`);
await page.focus("#quiet"); await page.keyboard.press("Space"); await wait(30);
check("ChoiceCard type=checkbox toggles with Space", await page.$eval("#quiet", (e) => e.type === "checkbox" && e.checked));
check("Button href renders a link styled as a button",
  await page.$eval("#btn-link", (e) => e.tagName === "A" && e.getAttribute("href") === "#docs" && e.classList.contains("sh-btn") && !e.target));
check("Button with an http(s) href opens in a new tab safely",
  await page.$eval("#btn-external", (e) => e.target === "_blank" && e.rel.includes("noopener")));
check("Badge has a warning tone", await page.$eval("#badge-warning", (e) => e.classList.contains("sh-badge--warning")));
await page.click("#toast-outside"); await wait(120);
check("toast() works outside components when a ToastProvider is mounted",
  (await page.$$eval(".sh-toast", (t) => t.map((e) => e.textContent))).some((t) => t.includes("Sent from outside React")));
const inputBorder = await page.$eval("#note, .sh-input", (e) => getComputedStyle(e).borderTopColor);
check("Inputs use the line-strong border (3:1 contrast)", inputBorder === "rgb(118, 134, 158)", inputBorder);

// Dark mode + mobile screenshots
await page.evaluate(() => window.scrollTo(0, 0)); await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]); await wait(400);
await page.screenshot({ path: shots + "dark.png", fullPage: true });
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
// ---------- react-hook-form (playground/forms.tsx) ----------
const rhfFields = ["city", "email", "notes", "size", "plan", "terms", "alerts", "guests", "volume", "visit", "stay", "pickup", "appointment", "reward", "channels", "view", "stars"];
const unfocusable = await page.evaluate(async (names) => {
  const missed = [];
  for (const n of names) {
    document.body.focus();
    window.rhf.setFocus(n);
    await new Promise((r) => setTimeout(r, 20));
    const wrap = document.querySelector(`[data-rhf="${n}"]`);
    if (!wrap || !wrap.contains(document.activeElement)) missed.push(n);
  }
  return missed;
}, rhfFields);
check("react-hook-form setFocus reaches every field", unfocusable.length === 0, unfocusable.length ? `no focus: ${unfocusable.join(", ")}` : `${rhfFields.length} fields`);

await page.evaluate(() => {
  window.rhf.reset();
  // `register` fields register before Controller fields render, so fill them in:
  // the first invalid field is then the first Controller one (the Combobox)
  for (const [k, v] of [["email", "ana@example.com"], ["notes", "Window seat"], ["size", "s"], ["plan", "pro"], ["terms", true]]) window.rhf.setValue(k, v);
  document.activeElement?.blur();
});
await page.click("#rhf-submit");
await wait(150);
const afterSubmit = await page.evaluate(() => ({
  focusedField: document.activeElement?.closest("[data-rhf]")?.getAttribute("data-rhf"),
  errors: Object.keys(window.rhf.formState.errors).sort().join(","),
}));
await page.evaluate(() => window.rhf.reset());
await wait(50);
check("react-hook-form: submitting empty focuses the first invalid field (Combobox)", afterSubmit.focusedField === "city",
  `focused ${afterSubmit.focusedField}; errors ${afterSubmit.errors}`);

await page.focus('[data-rhf="city"] input:not([type=hidden])');
await page.keyboard.type("Nog"); await wait(80);
await page.keyboard.press("Enter"); await wait(80);
const city = await page.evaluate(() => ({
  rhf: window.rhf.getValues("city"),
  native: new FormData(document.getElementById("rhf-form")).get("city"),
  shown: document.querySelector('[data-rhf="city"] input:not([type=hidden])').value,
}));
check("Combobox submits the option value, not its label (react-hook-form and native form)",
  city.rhf === "nog" && city.native === "nog" && city.shown === "Nogales", JSON.stringify(city));

await page.focus('[data-rhf="reward"] input[type=radio]');
await page.focus('[data-rhf="email"] input');
await page.focus('[data-rhf="visit"] button');
await page.focus('[data-rhf="email"] input');
await wait(80);
const touched = await page.evaluate(() => window.rhfTouched);
check("react-hook-form marks Controller fields touched on blur (RadioGroup, DatePicker)",
  touched.includes("reward") && touched.includes("visit") && !touched.includes("stars"), `touched: ${touched.join(", ")}`);

await page.click('[data-rhf="guests"] button[aria-label^="Increase"], [data-rhf="guests"] button:last-of-type');
await wait(80);
const guests = await page.evaluate(() => window.rhf.getValues("guests"));
check("NumberInput + button updates the react-hook-form value", guests === 1, `guests ${guests}`);
await page.evaluate(() => window.rhf.reset());

await page.setViewport({ width: 390, height: 844 });
await wait(100);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
check("No horizontal scroll at 390px", overflow <= 0, `overflow ${overflow}px`);
await page.screenshot({ path: shots + "mobile.png", fullPage: true });

// ---------- theming: CSS from stylhero-theme overrides the defaults in light and dark ----------
{
  const defaults = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "styles", "tokens.json"), "utf8"));
  const theme = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "themes", "violet.json"), "utf8"));
  const { tokens, errors: themeErrors } = mergeTheme(defaults, theme);
  const { css } = themeCss(defaults, tokens);
  // buttons animate background changes: read the final color, not one mid-transition
  await page.addStyleTag({ content: ".sh-btn { transition: none !important; }" });
  const primaryBg = () => page.$eval(".sh-btn--primary", (b) => getComputedStyle(b).backgroundColor);
  const before = await primaryBg();
  await page.evaluate((c) => { const s = document.createElement("style"); s.id = "test-theme"; s.textContent = c; document.head.append(s); }, css);
  const light = await primaryBg();
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const dark = await primaryBg();
  await page.evaluate(() => { document.documentElement.removeAttribute("data-theme"); document.getElementById("test-theme").remove(); });
  const after = await primaryBg();
  check("A stylhero-theme theme overrides the defaults in light and dark, and removing it restores them",
    !themeErrors.length && light === "rgb(109, 40, 217)" && dark === "rgb(167, 139, 250)" && after === before && before !== light,
    `default ${before}, light ${light}, dark ${dark}, removed ${after}`);
}

// Right-to-left: the whole playground under <html dir="rtl">
await page.setViewport({ width: 1280, height: 900 });
await page.evaluate(() => { document.documentElement.dir = "rtl"; window.scrollTo(0, 0); });
await wait(150);
await page.screenshot({ path: shots + "rtl.png", fullPage: true });
const rtlLayout = await page.evaluate(() => {
  const crumbs = [...document.querySelectorAll(".sh-breadcrumbs li")].map((li) => li.getBoundingClientRect());
  const g = document.querySelector('[data-attrs="grid"]');
  const search = g.querySelector(".sh-grid-table__search").getBoundingClientRect();
  const actions = g.querySelector(".sh-grid-table__actions").getBoundingClientRect();
  return {
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    crumbsRightToLeft: crumbs.length > 1 && crumbs[0].left > crumbs[crumbs.length - 1].left,
    gridActionsOnLeft: actions.right < search.left,
    chevron: getComputedStyle(document.querySelector('.sh-pagination__item[aria-label="Next page"] svg')).scale,
  };
});
check("RTL: the page mirrors with no sideways overflow (breadcrumbs, toolbars, flipped arrows)",
  rtlLayout.overflow <= 0 && rtlLayout.crumbsRightToLeft && rtlLayout.gridActionsOnLeft && rtlLayout.chevron === "-1 1", JSON.stringify(rtlLayout));

const thumb = await page.evaluate(() => {
  const input = [...document.querySelectorAll(".sh-switch input")].find((i) => i.checked) ?? document.querySelector(".sh-switch input");
  if (!input.checked) input.click();
  // after the 0.15s slide
  return new Promise((r) => setTimeout(() => r(new DOMMatrix(getComputedStyle(input, "::before").transform).m41), 300));
});
check("RTL: a switch's thumb moves to the left when on", thumb === -18, `translateX ${thumb}`);

const rtlTabs = await page.$$('[role="tab"]');
await rtlTabs[0].click(); await page.keyboard.press("ArrowLeft"); await wait(30);
check("RTL: Tabs ArrowLeft goes to the next tab", (await page.$eval('[role="tab"][aria-selected="true"]', (t) => t.textContent)) === "Week");

await center(M + '[role="tree"]');
await page.$$eval(M + '[role="treeitem"]', (items) => items.find((i) => i.querySelector(".sh-tree__label").textContent === "Hermosillo").focus());
const wasOpen = await page.evaluate(() => document.activeElement.getAttribute("aria-expanded"));
await page.keyboard.press("ArrowRight"); await wait(30);
const afterRight = await page.evaluate(() => document.activeElement.getAttribute("aria-expanded"));
await page.keyboard.press("ArrowLeft"); await wait(30);
const afterLeft = await page.evaluate(() => document.activeElement.getAttribute("aria-expanded"));
check("RTL: TreeView ArrowLeft expands and ArrowRight collapses", wasOpen === "true" && afterRight === "false" && afterLeft === "true", `${wasOpen} -> ${afterRight} -> ${afterLeft}`);

const cal = M + ".sh-card .sh-calendar ";
await center(cal);
await page.focus(cal + '.sh-calendar__day[tabindex="0"]');
const dayBefore = await page.evaluate(() => +document.activeElement.textContent);
await page.keyboard.press("ArrowLeft"); await wait(30);
const dayAfter = await page.evaluate(() => +document.activeElement.textContent);
check("RTL: Calendar ArrowLeft goes to the next day", dayAfter === dayBefore + 1 || dayAfter === 1, `${dayBefore} -> ${dayAfter}`);

await page.evaluate(() => { document.documentElement.removeAttribute("dir"); });
await wait(50);

// on a small phone the AppBar's links get their own row instead of being cut off
await page.setViewport({ width: 360, height: 780 });
await wait(100);
const appbar = await page.evaluate(() => {
  const nav = document.querySelector(".sh-appbar__nav");
  const navBox = nav.getBoundingClientRect();
  const hidden = [...nav.querySelectorAll(".sh-appbar__link")]
    .filter((a) => { const r = a.getBoundingClientRect(); return r.left < navBox.left - 0.5 || r.right > navBox.right + 0.5; })
    .map((a) => a.textContent);
  const logo = document.querySelector(".sh-appbar__logo").getBoundingClientRect();
  return { hidden, navBelowLogo: navBox.top >= logo.bottom - 0.5 };
});
check("AppBar at 360px shows every link on its own row", appbar.hidden.length === 0 && appbar.navBelowLogo,
  appbar.hidden.length ? `cut off: ${appbar.hidden.join(", ")}` : appbar.navBelowLogo ? "" : "links share the logo row");
await page.screenshot({ path: shots + "mobile-360-appbar.png" });

console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
console.log(errors.length ? "Console:\n" + errors.join("\n") : "No console errors or warnings.");
await browser.close();
if (results.some((r) => r.startsWith("FAIL")) || errors.length) process.exit(1);
