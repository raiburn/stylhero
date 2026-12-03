# Contributing to Stylhero

Thanks for helping. Bug reports, fixes, docs improvements and new components are all welcome.

## Before you start

- **Bugs:** [open an issue](https://github.com/raiburn/stylhero/issues/new/choose) with the package, version and a small reproduction.
- **New components or props:** open an issue first so we can agree on the API before you write it. Stylhero follows the Material UI component set (see the table in the [README](README.md#components)), but without `sx`, `styled()` or theme objects.
- **Security problems:** don't open a public issue. See [SECURITY.md](SECURITY.md).
- **Small fixes** (typos, docs, an obvious bug): just send a pull request.

## The repo

| Folder | What it is |
| --- | --- |
| `tokens.json` | The source of truth for colors, fonts, spacing, radii and shadows. Both packages generate their styles from it. |
| `ui/` | `@stylhero/ui`, the React / Next.js package. |
| `native/` | `@stylhero/native`, the React Native / Expo package. |
| `claude-design-system/` | Generated from `tokens.json` by the `ui` build. Don't edit it by hand. |

There is no root `package.json`: each package installs and runs on its own, so run commands from `ui/` or `native/`.

## Setup

You need Node.js 22 or newer. The `ui` tests also need Google Chrome (set `CHROME_PATH` if it isn't in the default location).

```bash
git clone https://github.com/raiburn/stylhero.git
cd stylhero/ui        # or native
npm install
```

## Checks to run before opening a pull request

**`ui/`**

```bash
npm run typecheck    # src/, the playground and the docs examples
npm run build        # regenerates styles from tokens.json and checks contrast
npm run size         # bundle size of typical imports against size-budget.json (run after build)
npm test             # builds the playground and runs the behavior tests in headless Chrome, then builds and checks the component pages
npm run playground   # optional: opens every component in your browser
```

**`native/`**

```bash
npm run typecheck    # src/, the tests and the docs examples
npm run build        # regenerates src/theme/tokens.ts from tokens.json
npm test             # Jest + React Native Testing Library, including every docs example
```

The playground is also the public demo at https://raiburn.github.io/stylhero/. It's rebuilt and published (`npm run site`, `.github/workflows/pages.yml`) whenever `ui/` changes on `main`, so a component you add to the playground shows up there.

**Component docs.** Each component's page (https://raiburn.github.io/stylhero/components/) is generated: its description and props come from the TypeScript source (`ui/docs/extract.mjs`), so a `/** JSDoc */` comment on the component and on each prop is the documentation. A new component also needs a short example in `ui/docs/examples.tsx` (named `<Component>Example`) and, if it's interactive, its keys and screen reader behavior in `ui/docs/notes.mjs`. `npm test` fails if a component has no description or example.

The React Native pages (https://raiburn.github.io/stylhero/native/) work the same way from `native/src`: a JSDoc comment on the component and its props, an example in `native/docs/examples.tsx`, and screen reader notes in `native/docs/notes.mjs`. Building the site reads native's types, so run `npm ci` in `native/` before `npm test` or `npm run site` in `ui/`.

**Right-to-left.** Write sides in `components.css` as logical properties (`margin-inline-start`, `padding-inline`, `inset-inline-end`, `border-inline-end`, `text-align: start`), multiply sideways `translateX` by `var(--sh-dir, 1)`, and give "next"/"back" icons the `sh-flip-rtl` class. Arrow-key handlers that move left or right should swap them when `isRtl()` (`ui/src/dir.ts`) is true. `npm test` fails on physical left/right CSS.

**Accessibility and size.** `npm test` runs [axe](https://github.com/dequelabs/axe-core) on the playground and every component page, in light and dark, and fails on any WCAG 2.1 A/AA problem. `npm run size` fails if an import grows more than its limit in `ui/size-budget.json`; if the growth is worth it, run `npm run size -- --update` and say why in the pull request.

CI runs the same checks (and the `ui` tests against React 18 and 19) on every pull request.

**Visual changes.** CI also screenshots every component's live example, in light and dark, on `main` and on your pull request, and compares them pixel by pixel. If anything looks different, the "Visual changes" check fails and its `visual-diff` artifact has before, after and diff images (the job summary lists which components changed). If the change is intended, a maintainer adds the **`visual change`** label and the check passes. To compare locally, build the site on both branches (`npm run site`) and run `npm run visual -- --base <main's ui/site> --head site`.

**Generated files must be committed.** If you edit `tokens.json`, run `npm run build` in both packages and commit `ui/styles/`, `claude-design-system/` and `native/src/theme/tokens.ts`. CI fails if they're out of date. Don't edit those files by hand.

## Guidelines

- **Accessibility is a requirement, not an extra.** Keyboard support, focus handling, ARIA roles and states, 44×44pt touch targets on native, and 4.5:1 text contrast (the token build checks it). Add a behavior test for new interactions in `ui/playground/test.mjs` or `native/__tests__/`.
- **Accept HTML attributes.** A `ui` component that renders its own root element should take that element's attributes and pass them through, merging `className`, `style` and event handlers with its own (see `Alert` for the pattern).
- **Use tokens**, not hard-coded colors or sizes. New colors go in `tokens.json` with a light and a dark value.
- **Server components:** only mark a `ui` component `"use client"` if it needs state, effects or event handlers.
- Keep pull requests focused: one fix or feature each.

## Changesets

If your change affects people using a package (a fix, a new prop, a breaking change), add a changeset in that package and commit it with your change:

```bash
cd ui                # or native
npm run changeset    # pick patch or minor, then write a one-line summary for users
```

While the packages are 0.x, use **minor** for new features and for anything breaking, and start the summary of a breaking change with `**Breaking:**`. Docs-only and test-only changes don't need a changeset.

The maintainer bundles changesets into releases; see [PUBLISHING.md](PUBLISHING.md).

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
