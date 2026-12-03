// Reads the component reference straight from the TypeScript source, so the docs
// can't drift from the code: every component exported from src/index.ts, its
// JSDoc description, and its props (type as written, required, default, JSDoc).
//   node docs/extract.mjs            -> prints a summary
//   import { extractComponents } ...  -> used by playground/site.mjs and the tests
import ts from "typescript";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ui = join(dirname(fileURLToPath(import.meta.url)), "..");
/** The React Native package; its pages need its own node_modules (react-native's types). */
export const nativeRoot = join(ui, "..", "native");

// the `// Group` comments in src/index.ts become the sidebar sections
const GROUP_NAMES = { "": "Core" };

// what the inherited HTML attributes belong to, by @types/react interface name
const ELEMENT_OF = {
  ButtonHTMLAttributes: "button", AnchorHTMLAttributes: "a", InputHTMLAttributes: "input",
  TextareaHTMLAttributes: "textarea", SelectHTMLAttributes: "select", FieldsetHTMLAttributes: "fieldset",
  TableHTMLAttributes: "table", ImgHTMLAttributes: "img", LabelHTMLAttributes: "label",
  SVGAttributes: "svg", SVGProps: "svg", OlHTMLAttributes: "ol", LiHTMLAttributes: "li",
  DialogHTMLAttributes: "dialog", HTMLAttributes: "element",
};

const fromReact = (decl) => /[\\/]node_modules[\\/]/.test(decl.getSourceFile().fileName);
const jsdoc = (symbol, checker) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
const tag = (symbol, name) => symbol.getJsDocTags().find((t) => t.name === name);
const tagText = (t) => (t ? ts.displayPartsToString(t.text ?? []).trim() : undefined);

/** Groups and the order components appear in, from the comments in src/index.ts. */
function groupsFromIndex(source) {
  const order = new Map();
  let group = GROUP_NAMES[""];
  for (const stmt of source.statements) {
    const comments = ts.getLeadingCommentRanges(source.text, stmt.getFullStart()) ?? [];
    for (const c of comments) {
      const text = source.text.slice(c.pos, c.end).replace(/^\/\/\s*/, "").trim();
      if (text) group = text;
    }
    if (ts.isExportDeclaration(stmt) && stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
      for (const el of stmt.exportClause.elements) if (!el.isTypeOnly) order.set(el.name.text, group);
    }
  }
  return order;
}

/** `{ a = 1, b = "x" }` defaults from the component's own destructuring. */
function defaultsOf(decl) {
  let fn = decl;
  if (ts.isVariableDeclaration(decl)) {
    fn = decl.initializer;
    // forwardRef(...) / memo(...)
    while (fn && ts.isCallExpression(fn)) fn = fn.arguments[0];
  }
  const out = {};
  if (!fn || !(ts.isFunctionDeclaration(fn) || ts.isArrowFunction(fn) || ts.isFunctionExpression(fn))) return out;
  const collect = (pattern) => {
    for (const el of pattern.elements) {
      if (!el.initializer || el.dotDotDotToken) continue;
      const key = el.propertyName ? el.propertyName.getText() : el.name.getText();
      out[key] = el.initializer.getText();
    }
  };
  const first = fn.parameters[0];
  if (first && ts.isObjectBindingPattern(first.name)) collect(first.name);
  // const { a = 1 } = props;
  const propsName = first && ts.isIdentifier(first.name) ? first.name.text : null;
  if (propsName && fn.body && ts.isBlock(fn.body)) {
    for (const stmt of fn.body.statements) {
      if (!ts.isVariableStatement(stmt)) continue;
      for (const d of stmt.declarationList.declarations) {
        if (ts.isObjectBindingPattern(d.name) && d.initializer?.getText() === propsName) collect(d.name);
      }
    }
  }
  return out;
}

/** Type text as the author wrote it, else the checker's version. */
function typeText(prop, decl, checker) {
  if (decl && !fromReact(decl) && (ts.isPropertySignature(decl) || ts.isPropertyDeclaration(decl)) && decl.type) {
    return decl.type.getText().replace(/\s+/g, " ");
  }
  const t = checker.getTypeOfSymbol(prop);
  return checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation).replace(/ \| undefined$/, "");
}

const joinTypes = (types) => {
  const set = [...new Set(types)];
  if (set.length === 2 && set.includes("true") && set.includes("false")) return "boolean";
  return set.map((t) => (set.length > 1 && t.includes("=>") ? `(${t})` : t)).join(" | ");
};

const ELEMENT_NAMES = { Div: "div", Span: "span", Heading: "h2", OList: "ol", UList: "ul", LI: "li", Paragraph: "p", Anchor: "a", Button: "button", Input: "input", Image: "img", Table: "table", Dialog: "dialog", FieldSet: "fieldset", Nav: "nav" };
/** For `HTMLAttributes<HTMLDivElement>`: which element, read from the component's props type. */
function rootElement(source, name) {
  const alias = source.statements.find((s) => (ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) && s.name.text === `${name}Props`);
  const text = (alias ?? source).getText();
  const m = text.match(/HTMLAttributes<HTML(\w*)Element>/);
  return m ? ELEMENT_NAMES[m[1]] ?? (m[1] ? m[1].toLowerCase() : null) : null;
}

/** `root`: the package folder (ui by default, or `nativeRoot`); reads its src/index.ts and tsconfig. */
/** For a React Native component: which core component its extra props go to, from its props type. */
function nativeElement(source, name) {
  const alias = source.statements.find((s) => ts.isTypeAliasDeclaration(s) && s.name.text === `${name}Props`);
  const m = alias?.type.getText().match(/\b(?:RN)?(View|Pressable|TextInput|TextField|Text)Props\b/);
  if (!m) return null;
  return `rn:${m[1] === "TextField" ? "TextInput" : m[1]}`;
}

export function extractComponents({ root = ui } = {}) {
  const indexFile = join(root, "src", "index.ts");
  const config = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile).config;
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const program = ts.createProgram([indexFile], parsed.options);
  const checker = program.getTypeChecker();
  const index = program.getSourceFile(indexFile);
  const groups = groupsFromIndex(index);
  const moduleSymbol = checker.getSymbolAtLocation(index);

  // every type alias / interface in src, for the "Types" section under the props table
  const typeDefs = new Map();
  for (const sf of program.getSourceFiles()) {
    if (fromReact({ getSourceFile: () => sf }) || !sf.fileName.includes("/src/")) continue;
    for (const st of sf.statements) {
      if (ts.isTypeAliasDeclaration(st) || ts.isInterfaceDeclaration(st)) {
        typeDefs.set(st.name.text, st.getText().replace(/^export /, ""));
      }
    }
  }
  const typesUsed = (texts) => {
    const out = new Map();
    const visit = (text, depth) => {
      for (const [id] of text.matchAll(/(?<![\w.])[A-Z][A-Za-z0-9]*/g)) {
        if (out.has(id) || !typeDefs.has(id) || depth > 2) continue;
        out.set(id, typeDefs.get(id));
        visit(typeDefs.get(id), depth + 1);
      }
    };
    texts.forEach((t) => visit(t, 0));
    return [...out].map(([name, source]) => ({ name, source }));
  };

  const components = [];
  for (const exported of checker.getExportsOfModule(moduleSymbol)) {
    const name = exported.getName();
    if (!/^[A-Z]/.test(name) || !groups.has(name)) continue; // types, hooks and helpers
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const decl = symbol.valueDeclaration ?? symbol.declarations?.[0];
    if (!decl) continue;
    const type = checker.getTypeOfSymbolAtLocation(symbol, decl);
    const signature = type.getCallSignatures()[0];
    if (!signature) continue;
    const param = signature.getParameters()[0];
    const propsType = param ? checker.getTypeOfSymbolAtLocation(param, decl) : null;

    // a union of props (Button with/without href, Combobox single/multiple) lists every member's props
    const members = propsType ? (propsType.isUnion() ? propsType.types : [propsType]) : [];
    const defaults = defaultsOf(decl);
    const props = new Map();
    const inherits = new Set();
    let inheritedCount = 0;
    for (const member of members) {
      for (const prop of checker.getPropertiesOfType(member)) {
        const pname = prop.getName();
        if (pname === "key") continue;
        // a prop declared both by React and by the component (Button's href) is the component's
        const pdecl = prop.declarations?.find((d) => !fromReact(d)) ?? prop.valueDeclaration ?? prop.declarations?.[0];
        if (pdecl && fromReact(pdecl)) {
          if (pname === "ref") continue;
          const owner = pdecl.parent && ts.isInterfaceDeclaration(pdecl.parent) ? pdecl.parent.name.text : "";
          if (ELEMENT_OF[owner]) inherits.add(ELEMENT_OF[owner]);
          else if (/Attributes$/.test(owner)) inherits.add("element");
          inheritedCount++;
          continue;
        }
        const t = typeText(prop, pdecl, checker);
        const required = !(prop.flags & ts.SymbolFlags.Optional);
        const existing = props.get(pname);
        if (existing) {
          // same prop in several union members: merge, skip `undefined`-only variants
          if (t !== "undefined" && !existing.types.includes(t)) existing.types.push(t);
          existing.required = existing.required && required;
          if (!existing.description) existing.description = jsdoc(prop, checker);
          continue;
        }
        props.set(pname, {
          name: pname,
          types: t === "undefined" ? [] : [t],
          required,
          default: tagText(tag(prop, "default")) ?? defaults[pname],
          description: jsdoc(prop, checker),
        });
      }
    }

    const list = [...props.values()]
      .filter((p) => p.types.length)
      .map(({ types, ...p }) => ({ ...p, type: joinTypes(types) }));
    // documented and required props first, then alphabetical
    list.sort((a, b) => (b.required - a.required) || a.name.localeCompare(b.name));
    let element = [...inherits].find((e) => e !== "element") ?? (inherits.size ? "element" : null);
    if (element === "element") element = rootElement(decl.getSourceFile(), name) ?? "element";
    // React Native: props spread from View / Pressable / TextInput / Text (`Omit<ViewProps, …> & {…}`)
    if (!element && inheritedCount) element = nativeElement(decl.getSourceFile(), name);

    components.push({
      name,
      group: groups.get(name),
      file: relative(root, decl.getSourceFile().fileName).replace(/\\/g, "/"),
      description: jsdoc(symbol, checker),
      refTarget: /forwardRef/.test(ts.isVariableDeclaration(decl) ? decl.initializer?.getText().slice(0, 40) ?? "" : ""),
      props: list,
      types: typesUsed(list.map((p) => p.type)).filter((t) => !t.name.endsWith("Props")),
      inherits: element,
      inheritedCount,
    });
  }
  const order = [...groups.keys()];
  return components.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const all = extractComponents(process.argv.includes("--native") ? { root: nativeRoot } : {});
  for (const c of all) {
    console.log(`${c.group.padEnd(26)} ${c.name.padEnd(18)} ${String(c.props.length).padStart(3)} props${c.inherits ? ` + <${c.inherits}> (${c.inheritedCount})` : ""}${c.description ? "" : "  (no description)"}`);
  }
  console.log(`${all.length} components`);
}
