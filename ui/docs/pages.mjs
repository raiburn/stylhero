// Writes the component reference into the demo site (see playground/site.mjs):
//   components/index.html        every @stylhero/ui component, by group
//   components/<name>.html       description, live example + its source, props, types,
//                                keyboard and screen reader notes, link to the source
//   native/index.html, native/<name>.html
//                                the same for @stylhero/native, from native/src and
//                                native/docs (examples there are code only: React Native
//                                renders natively, so the package's Jest tests render them)
import ts from "typescript";
import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { extractComponents, nativeRoot } from "./extract.mjs";
import { notes } from "./notes.mjs";
import { notes as nativeNotes } from "../../native/docs/notes.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const REPO = "https://github.com/raiburn/stylhero";

/** The two packages that get reference pages, and where their pieces live. */
export const PACKAGES = {
  ui: {
    npm: "@stylhero/ui", folder: "components", title: "Components", repoDir: "ui", extract: {},
    examples: join(here, "examples.tsx"), notes, live: true,
    lead: (n) => `${n} components for React and Next.js. Each page has a live example and its code, the props generated from the TypeScript source, and keyboard and screen reader notes.`,
    description: "Reference for every @stylhero/ui component: live examples, props, keyboard and accessibility notes.",
  },
  native: {
    npm: "@stylhero/native", folder: "native", title: "React Native", repoDir: "native", extract: { root: nativeRoot },
    examples: join(nativeRoot, "docs", "examples.tsx"), notes: nativeNotes, live: false,
    lead: (n) => `${n} components for React Native and Expo, built from the same tokens as the web package. Each page has an example, the props generated from the TypeScript source, and notes on how VoiceOver and TalkBack read it. The examples aren't live here, since the components render natively: every one is type-checked and rendered in the package's tests.`,
    description: "Reference for every @stylhero/native component: examples, props and screen reader notes.",
  },
};

export const slug = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** JSDoc text to HTML: escapes, `code`, paragraphs. */
const prose = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const para = (s) => s.split(/\n\s*\n/).map((p) => `<p>${prose(p.replace(/\n/g, " "))}</p>`).join("\n");

/** Identifiers a top-level statement refers to but doesn't declare inside itself. */
function freeIdents(statement) {
  const declared = new Set();
  const refs = new Set();
  const own = new Set();
  if (ts.isVariableStatement(statement)) statement.declarationList.declarations.forEach((d) => own.add(d.name));
  else if (statement.name) own.add(statement.name);
  const declare = (name) => {
    if (ts.isIdentifier(name)) declared.add(name.text);
    else for (const el of name.elements ?? []) if (!ts.isOmittedExpression(el)) declare(el.name);
  };
  const walk = (node) => {
    if ((ts.isVariableDeclaration(node) || ts.isParameter(node) || ts.isBindingElement(node)) && !own.has(node.name)) declare(node.name);
    if ((ts.isFunctionDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name && !own.has(node.name)) declared.add(node.name.text);
    if (ts.isIdentifier(node)) {
      const p = node.parent;
      const isName =
        own.has(node) ||
        (ts.isPropertyAccessExpression(p) && p.name === node) ||
        ((ts.isPropertyAssignment(p) || ts.isPropertySignature(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p)) && p.name === node) ||
        (ts.isJsxAttribute(p) && p.name === node) ||
        (ts.isBindingElement(p) && p.propertyName === node);
      if (!isName) refs.add(node.text);
    }
    ts.forEachChild(node, walk);
  };
  walk(statement);
  return new Set([...refs].filter((r) => !declared.has(r)));
}

/** Each `<Name>Example` function's source, with the helpers it uses and its imports. */
export function exampleSources(file = PACKAGES.ui.examples) {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imports = new Map(); // identifier -> module
  const decls = new Map(); // top-level name -> { text, isExample }
  for (const st of source.statements) {
    if (ts.isImportDeclaration(st)) {
      const mod = st.moduleSpecifier.text;
      for (const el of st.importClause?.namedBindings?.elements ?? []) imports.set(el.name.text, { mod, type: el.isTypeOnly });
      continue;
    }
    const names = ts.isVariableStatement(st)
      ? st.declarationList.declarations.map((d) => d.name.getText())
      : st.name ? [st.name.text] : [];
    // the statement without the comment lines above it, unless the comment is inside the function
    const body = text.slice(st.getStart(), st.getEnd());
    for (const n of names) decls.set(n, { text: body.replace(/^export /, ""), example: /Example$/.test(n), free: freeIdents(st) });
  }
  const out = {};
  for (const [name, d] of decls) {
    if (!d.example) continue;
    // helpers it uses, in file order (transitively)
    const need = new Set();
    const visit = (free) => {
      for (const id of free) {
        if (id === name || need.has(id) || !decls.has(id) || decls.get(id).example) continue;
        need.add(id);
        visit(decls.get(id).free);
      }
    };
    visit(d.free);
    const helpers = [...decls.keys()].filter((n) => need.has(n));
    const code = [...helpers.map((n) => decls.get(n).text), d.text].join("\n\n");
    const used = new Set([d, ...helpers.map((n) => decls.get(n))].flatMap((x) => [...x.free]));
    const byModule = new Map();
    for (const [id, { mod, type }] of imports) {
      if (!used.has(id)) continue;
      if (!byModule.has(mod)) byModule.set(mod, []);
      byModule.get(mod).push(type ? `type ${id}` : id);
    }
    const importLines = [...byModule].map(([mod, ids]) => `import { ${ids.join(", ")} } from "${mod}";`);
    out[name.replace(/Example$/, "")] = `${importLines.join("\n")}\n\n${code}\n`;
  }
  return out;
}

function propsTable(c) {
  if (!c.props.length) return "<p>No props of its own.</p>";
  const rows = c.props.map((p) => `
      <tr id="prop-${esc(p.name)}">
        <td><code class="docs-prop">${esc(p.name)}</code>${p.required ? ' <span class="sh-badge sh-badge--primary">required</span>' : ""}</td>
        <td><code class="docs-type">${esc(p.type)}</code></td>
        <td>${p.default !== undefined ? `<code${p.default.length <= 24 ? ' class="docs-nowrap"' : ""}>${esc(p.default)}</code>` : '<span class="docs-none">-</span>'}</td>
        <td>${p.description ? prose(p.description) : ""}</td>
      </tr>`).join("");
  return `<div class="sh-table-wrap"><table class="sh-table docs-props">
      <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
      <tbody>${rows}
      </tbody></table></div>`;
}

function inheritsNote(c) {
  const parts = [];
  if (c.inherits?.startsWith("rn:")) {
    const rn = c.inherits.slice(3);
    parts.push(`Also takes React Native's <code>${esc(rn)}</code> props (<code>testID</code>, <code>accessibilityHint</code>, <code>onLayout</code>…), passed to that ${esc(rn)}.`);
  } else if (c.inherits) {
    parts.push(c.inherits === "element"
      ? "Also takes the HTML attributes of its root element (<code>id</code>, <code>style</code>, <code>data-*</code>, <code>aria-*</code>, event handlers…)."
      : `Also takes every <code>&lt;${esc(c.inherits)}&gt;</code> attribute (<code>id</code>, <code>style</code>, <code>data-*</code>, <code>aria-*</code>, event handlers…), passed to that element.`);
  }
  if (c.refTarget) parts.push("Takes a <code>ref</code>.");
  return parts.length ? `<p class="docs-muted">${parts.join(" ")}</p>` : "";
}

function shell({ title, description, depth, version, themes, sidebar, main, cfg, isIndex }) {
  const up = "../".repeat(depth);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono&display=swap">
<link rel="stylesheet" href="${up}styles/tokens.css">
<link rel="stylesheet" href="${up}styles/components.css">
<link rel="stylesheet" href="${up}docs.css">
<link rel="stylesheet" id="sh-theme" disabled data-base="${up}">
</head>
<body>
<a class="sh-skip-link" href="#content">Skip to content</a>
<header class="docs-top">
  <a class="docs-top__brand" href="${up}index.html"><img src="${up}favicon.svg" alt="" width="24" height="24"> Stylhero <span class="docs-muted">${esc(version)}</span></a>
  <nav class="docs-top__nav" aria-label="Site">
    <a href="${up}index.html">Live demo</a>
    <a href="${up}components/index.html"${isIndex && cfg.folder === "components" ? ' aria-current="page"' : ""}>Components</a>
    <a href="${up}native/index.html"${isIndex && cfg.folder === "native" ? ' aria-current="page"' : ""}>React Native</a>
    <a href="${REPO}#readme">GitHub</a>
  </nav>
  <label class="intro__theme">Theme
    <span class="sh-select-wrap"><select class="sh-input" id="theme-picker">
      <option value="">Ocean (default)</option>
${themes.map((t) => `      <option value="${t}">${t[0].toUpperCase() + t.slice(1)}</option>`).join("\n")}
    </select></span>
  </label>
</header>
<div class="docs-layout">
  <details class="docs-side" open>
    <summary>${esc(cfg.title)}</summary>
    ${sidebar}
  </details>
  <main id="content" class="docs-main" tabindex="-1">
${main}
  </main>
</div>
<script src="${up}theme.js"></script>
</body>
</html>
`;
}

function sidebarHtml(groups, current) {
  return [...groups].map(([group, list]) => `
    <h2 class="docs-side__group">${esc(group)}</h2>
    <ul>${list.map((c) => `<li><a href="${slug(c.name)}.html"${c.name === current ? ' aria-current="page"' : ""}>${esc(c.name)}</a></li>`).join("")}</ul>`).join("");
}

export async function writeComponentPages({ out, version, themes, pkg = "ui" }) {
  const cfg = PACKAGES[pkg];
  const all = extractComponents(cfg.extract);
  const sources = exampleSources(cfg.examples);
  const icons = all.filter((c) => c.group === "Icons");
  const components = all.filter((c) => c.group !== "Icons");
  if (icons.length) components.push({ name: "Icons", group: "Icons", file: "src/icons.tsx", props: [], types: [], inherits: "svg", refTarget: false,
    description: `${icons.length} icons from Lucide (ISC license), inlined so the package has no icon dependency. They take every \`<svg>\` attribute and use \`currentColor\`. For more, use \`lucide-react\` directly: Stylhero's components accept any icon element.` });

  const groups = new Map();
  for (const c of components) {
    if (!groups.has(c.group)) groups.set(c.group, []);
    groups.get(c.group).push(c);
  }
  const dir = join(out, cfg.folder);
  await mkdir(dir, { recursive: true });

  for (const c of components) {
    const n = cfg.notes[c.name] ?? {};
    const code = c.name === "Icons"
      ? `import { Button, IconButton, SearchIcon, XIcon } from "@stylhero/ui";\n\n<Button><SearchIcon /> Search</Button>\n<IconButton label="Close"><XIcon /></IconButton>\n`
      : sources[c.name];
    const toc = [["example", "Example"], ["props", "Props"], c.types.length && ["types", "Types"], n.keyboard && ["keyboard", "Keyboard"], n.gestures && ["gestures", "Screen reader gestures"], n.a11y && ["accessibility", "Accessibility"]].filter(Boolean);
    const main = `
    <p class="docs-crumb"><a href="index.html">${esc(cfg.title)}</a> / ${esc(c.group)}</p>
    <h1>${esc(c.name)}</h1>
    ${c.description ? `<div class="docs-lead">${para(c.description)}</div>` : ""}
    <pre class="docs-code docs-code--import"><code>import { ${esc(c.name === "Icons" ? "SearchIcon" : c.name)} } from "${cfg.npm}";</code></pre>
    <nav class="docs-toc" aria-label="On this page"><ul>${toc.map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join("")}</ul></nav>

    <section aria-labelledby="example"><h2 id="example">Example</h2>
      ${cfg.live ? `<div class="docs-example"><div id="example-root" data-example="${esc(c.name)}"></div></div>
      ${code ? `<details class="docs-source" open><summary>Code</summary><pre class="docs-code" tabindex="0" aria-label="Example code"><code>${esc(code)}</code></pre></details>` : ""}`
      : `<pre class="docs-code" tabindex="0" aria-label="Example code"><code>${esc(code)}</code></pre>`}
    </section>

    <section aria-labelledby="props"><h2 id="props">Props</h2>
      ${c.name === "Icons" ? "<p>Every <code>&lt;svg&gt;</code> attribute, e.g. <code>className</code>, <code>width</code> and <code>strokeWidth</code>.</p>" : propsTable(c)}
      ${c.name === "Icons" ? "" : inheritsNote(c)}
    </section>
    ${c.types.length ? `
    <section aria-labelledby="types"><h2 id="types">Types</h2>
      <pre class="docs-code" tabindex="0" aria-label="Type definitions"><code>${esc(c.types.map((t) => t.source).join("\n\n"))}</code></pre>
    </section>` : ""}
    ${n.keyboard ? `
    <section aria-labelledby="keyboard"><h2 id="keyboard">Keyboard</h2>
      <div class="sh-table-wrap"><table class="sh-table"><thead><tr><th scope="col">Key</th><th scope="col">Does</th></tr></thead><tbody>
        ${n.keyboard.map(([k, d]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${prose(d)}</td></tr>`).join("\n        ")}
      </tbody></table></div>
    </section>` : ""}
    ${n.gestures ? `
    <section aria-labelledby="gestures"><h2 id="gestures">Screen reader gestures</h2>
      <div class="sh-table-wrap"><table class="sh-table"><thead><tr><th scope="col">Gesture (VoiceOver / TalkBack)</th><th scope="col">Does</th></tr></thead><tbody>
        ${n.gestures.map(([g, d]) => `<tr><td>${esc(g)}</td><td>${prose(d)}</td></tr>`).join("\n        ")}
      </tbody></table></div>
    </section>` : ""}
    ${n.a11y ? `
    <section aria-labelledby="accessibility"><h2 id="accessibility">Accessibility</h2>
      <ul>${n.a11y.map((a) => `<li>${prose(a)}</li>`).join("")}</ul>
    </section>` : ""}

    <p class="docs-muted docs-foot">Generated from <a href="${REPO}/blob/main/${cfg.repoDir}/${esc(c.file)}"><code>${esc(c.file)}</code></a>. Something wrong or missing? <a href="${REPO}/issues/new/choose">Open an issue</a>.</p>
    ${cfg.live ? '<script src="../docs.js"></script>' : ""}`;
    await writeFile(join(dir, `${slug(c.name)}.html`), shell({
      title: `${c.name}: Stylhero`,
      description: (c.description || `${c.name} component`).split("\n")[0].replace(/`/g, ""),
      depth: 1, version, themes, sidebar: sidebarHtml(groups, c.name), main, cfg,
    }));
  }

  const index = `
    <h1>${esc(cfg.title)}</h1>
    <p class="docs-lead">${esc(cfg.lead(components.length))}</p>
    <pre class="docs-code docs-code--import"><code>npm i ${cfg.npm}</code></pre>
    ${[...groups].map(([group, list]) => `
    <section aria-labelledby="g-${slug(group.replace(/\W+/g, "-"))}">
      <h2 id="g-${slug(group.replace(/\W+/g, "-"))}">${esc(group)}</h2>
      <ul class="docs-cards">${list.map((c) => `
        <li><a href="${slug(c.name)}.html"><strong>${esc(c.name)}</strong><span>${prose((c.description || "").replace(/\s+/g, " ").trim())}</span></a></li>`).join("")}
      </ul>
    </section>`).join("")}`;
  await writeFile(join(dir, "index.html"), shell({
    title: `${cfg.title}: Stylhero`, description: cfg.description,
    depth: 1, version, themes, sidebar: sidebarHtml(groups, null), main: index, cfg, isIndex: true,
  }));
  return { count: components.length, missingExamples: components.filter((c) => c.name !== "Icons" && !sources[c.name]).map((c) => c.name) };
}
