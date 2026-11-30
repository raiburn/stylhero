# Publishing to npm

| Package | Folder | Tag | Changelog |
| --- | --- | --- | --- |
| `@stylhero/ui` | `ui/` | `vX.Y.Z` | `ui/CHANGELOG.md` |
| `@stylhero/native` | `native/` | `native-vX.Y.Z` | `native/CHANGELOG.md` |

Run the commands below from the package's folder.

Releases are published by GitHub Actions (`.github/workflows/release.yml`), not from your machine. When a change to the version in `ui/package.json` or `native/package.json` reaches `main`, the workflow, for each package:

1. checks whether that version is already on npm, and stops if it is
2. runs `npm publish --provenance` (which first runs the typecheck, build and tests, see below)
3. tags the commit and creates a GitHub release from its CHANGELOG entry (`@stylhero/ui` releases are marked "Latest")

Provenance means the npm page shows that the package was built from this repository by GitHub Actions, and links to the exact commit and workflow run.

## How the workflow signs in to npm

Through **trusted publishing**: npm trusts `release.yml` in `raiburn/stylhero` (set on each package's **Settings** page on npmjs.com), and the workflow signs in with a short-lived GitHub identity token. There is no npm token stored in the repository. Each package's publishing access is also set to "Require two-factor authentication and disallow tokens", so a leaked token couldn't publish it either.

Done for `@stylhero/ui` on 2026-11-28 (first published as 0.5.0).

### First release of a new package (`@stylhero/native`, or any future one)

npm can only trust a package that already exists, so a package's very first publish needs a temporary token:

1. On npmjs.com: avatar → **Access Tokens** → **Generate New Token** → **Granular Access Token**. Read and write access to packages in the `stylhero` scope, allow it to bypass two-factor auth (the workflow can't type a code), expiry 1 day.
2. On GitHub: raiburn/stylhero → **Settings** → **Secrets and variables** → **Actions** → **New repository secret** named `NPM_TOKEN`.
3. Run **Actions** → **Release** → **Run workflow** on `main` (or merge the version bump). Packages already on npm are skipped.
4. Right after it succeeds, on the new package's page on npmjs.com → **Settings**:
   - **Trusted Publisher** → **GitHub Actions**: user `raiburn`, repository `stylhero`, workflow filename `release.yml`, no environment.
   - **Publishing access** → "Require two-factor authentication and disallow tokens" → **Update Package Settings**.
5. Revoke the token on npm and delete the `NPM_TOKEN` secret on GitHub (`gh secret delete NPM_TOKEN`).

Every package has `publishConfig.access: "public"`. Scoped packages are private (paid) by default, so without it the first publish would fail.

## Releasing a new version

1. Each pull request that changes a package adds a changeset (`npm run changeset` in that package's folder).
2. When you want to release, make a branch from `main` and bump the version:
   ```bash
   cd ui                       # or native
   npx changeset status        # what's pending
   npm run version-packages    # bumps package.json and the lockfile, writes CHANGELOG.md, deletes the changesets
   ```
   Tidy the new CHANGELOG entry: give the heading a date (`## X.Y.Z - YYYY-MM-DD`) and sort the items into Added / Changed / Fixed / Removed. While the version is `0.x`, a `minor` may be breaking: list those under "Changed".
3. Open a pull request named "Stylhero vX.Y.Z" (or "@stylhero/native vX.Y.Z"). When CI passes, merge it. The release workflow publishes, tags and creates the GitHub release. Follow it under the repository's **Actions** tab.

If the publish step fails (for example, a test failure, or a misconfigured trusted publisher), fix the cause and rerun it from **Actions** → **Release** → **Run workflow**. It skips versions that are already on npm, so rerunning is always safe.

### What `npm publish` checks first

`npm publish` runs the `prepublishOnly` script and stops if any step fails, so a broken build can't be published. For `@stylhero/ui`:

1. `npm run typecheck`: `tsc --noEmit` over `src/` and the playground.
2. `npm run build`: regenerates `styles/tokens.css` and `styles/tailwind.css` from `../tokens.json` (and fails if any text/background pair drops below 4.5:1 contrast), then builds `dist/` with tsup.
3. `npm test`: runs the theme tool and docs tests, the 110 behavior checks (axe accessibility scans included) in headless Chrome, and loads every component page of the site.

For `@stylhero/native`: `npm run typecheck`, then `npm run build` (regenerates `src/theme/tokens.ts`, then `tsc` to `dist/`), then `npm test` (Jest).

### Publishing by hand

Only if GitHub Actions is unavailable. This build has no provenance.

```bash
npm login
cd ui
npm run check:pack    # optional: list what will be uploaded
npm publish           # enter your 2FA code when asked
git tag vX.Y.Z && git push origin vX.Y.Z
```

The tests need Google Chrome. If it isn't at `C:/Program Files/Google/Chrome/Application/chrome.exe`, set `CHROME_PATH="/path/to/chrome"` first.

### If you published something broken

`npm deprecate @stylhero/ui@X.Y.Z "reason"` and release a fixed version. `npm unpublish` only works within 72 hours and the version number can never be reused.

## Notes for users of the package

- Fonts are not bundled. Next.js apps load them with `next/font` (see `ui/README.md`); other apps (e.g. Vite) need a Google Fonts `<link>` or `@fontsource/plus-jakarta-sans`, otherwise text falls back to Segoe UI / system-ui.
- Tested with a fresh Vite 8 + React 19 + TypeScript app installing the packed tarball: `tsc -b && vite build` passes, and the page renders with no console errors.
