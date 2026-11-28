# Changelog

All notable changes to `@stylhero/native` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
While the version is 0.x, a minor release may contain breaking changes; they are
always listed under **Changed** or **Removed**.

New entries are generated with [Changesets](https://changesets.dev) (see
`.changeset/README.md`). Version headings are written without brackets
(`## 0.1.0 - 2026-11-27`) so `changeset version` inserts new releases right below
"Unreleased".

## Unreleased

## 0.1.0 - 2026-11-27

First release.

### Added

- `ThemeProvider` and `useTheme`: a typed theme generated from the same `tokens.json` as `@stylhero/ui` (colors in light and dark, type, spacing, radii, shadows). `colorScheme` is `"system"` (default), `"light"` or `"dark"`, and an optional `fonts` resolver maps token families and weights to loaded font names.
- Components: `Text` (token variants and tones), `Stack`, `Button` (`primary`, `secondary`, `ghost`, `danger`; `sm`/`md`/`lg`; `loading`, `icon`, `fullWidth`, `numberOfLines`), `IconButton`, `Badge`, `Card` (title, subtitle, action, footer, `elevated`/`outlined`, pressable), `TextField` (label, hint, error, leading/trailing slots, `announceError`) and `ListItem`.
- Accessibility built in: 44×44pt touch targets, roles and states for screen readers, headings marked as headers, font scaling with wrapping button labels, labelled form fields whose errors are announced, and the `lineStrong` border token (3:1 contrast) on inputs.
