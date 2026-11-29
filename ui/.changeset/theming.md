---
"@stylhero/ui": minor
---

Theming: use Stylhero with your own brand.

- New `stylhero-theme` command (`npx stylhero-theme`). `init` writes a starter theme with every color, its light and dark value and what it's for; `stylhero-theme theme.json -o theme.css` writes CSS that overrides only what you changed. It runs Stylhero's own checks first (valid colors; 4.5:1 text and 3:1 control-border contrast in light and dark) and writes nothing if one fails. `--check` only checks, for CI.
- Stylhero's tokens are importable as `@stylhero/ui/tokens.json`.
- README: a theming section. The live demo has a theme picker with two example themes.
