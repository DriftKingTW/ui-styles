# ui-styles

Visual styles for web apps as CSS tokens. Every style sets the same token names
([`contract.json`](contract.json)), so an app that uses its roles (`bg-surface`, `rounded-card`,
`shadow-glass`) changes its look by changing one import. Plus a Claude Code plugin with the
design rules that go with them.

A personal toolkit, shared in case it is useful. No support is offered.

## Styles

| Style | Look |
|---|---|
| `glass` | Solid white (or near-black) cards with a hairline edge; bars, sidebars, dialogs and floating controls as translucent, blurred glass with no drawn edge; large soft corners; one accent |

## What's in it

| Import | What |
|---|---|
| `@driftkingtw/ui-styles/<style>/tokens.css` | The style's `--ui-*` tokens: colours (light on `:root`, dark on `.dark`), corners, type (a Latin face an app can replace, a CJK face per language), easing and durations |
| `@driftkingtw/ui-styles/<style>/base.css` | Page defaults and native controls, all without specificity: type per language, Korean word breaks, keyboard focus in the accent, smooth control transitions, a scroll bar that never shifts the layout, check boxes, radios, selects and ranges in the style, less motion on request |
| `@driftkingtw/ui-styles/<style>/tailwind.css` | Tailwind 4: the tokens and base, mapped to colour, radius, shadow, font and easing roles in `@theme`, and the utilities: surfaces (`glass`, `glass-strong`, `glass-docked`, `glass-solid`), motion (`press`; `enter-fade`, `enter-dim`, `enter-pop`, which also animate leaving), `break-phrases` for CJK headings and `scrollbar-thin` |
| `@driftkingtw/ui-styles/<style>/utilities.css` | The same utilities as plain classes (generated), for Tailwind 3, Sass or plain CSS |
| `@driftkingtw/ui-styles/tailwind3` | A Tailwind 3 preset with the same roles |
| `@driftkingtw/ui-styles/contract.json` | The token names every style sets |
| Claude Code plugin `ui-design` | The `ui` skill (layout, copy, balance, every language, focus and motion) and the `style` skill (how an app uses a style, and each style's rules) |

## Install

From a release tag. Yarn 4 fetches git dependencies only from approved repositories:

```yaml
# .yarnrc.yml
approvedGitRepositories:
  - "https://github.com/DriftKingTW/ui-styles.git"
```

```sh
yarn add -D @driftkingtw/ui-styles@github:DriftKingTW/ui-styles#v0.1.0
```

Tailwind 4, in the app's main CSS:

```css
@import "tailwindcss";
@import "@driftkingtw/ui-styles/glass/tailwind.css";
@custom-variant dark (&:where(.dark, .dark *));

/* Only what the app changes, in both themes when it is themed. */
:root { --ui-accent: #1e6b47; --ui-font-latin: "Inter Variable"; }
.dark { --ui-accent: #3fae78; --ui-on-accent: #04150d; }
```

Tailwind 3 or Sass: import `glass/tokens.css`, `glass/base.css` and `glass/utilities.css`, and
`presets: [require("@driftkingtw/ui-styles/tailwind3")]` in `tailwind.config.js`.

Dark mode is the `.dark` class on `<html>`, set before the first paint.

Claude Code plugin, for one app or for every project:

```sh
claude plugin marketplace add DriftKingTW/ui-styles --scope project
claude plugin install ui-design@ui-styles --scope project   # or --scope user
```

## Develop

`yarn check` runs the typecheck and the tests: every style sets every contract token (themed ones
in both themes, per-language ones only in `:lang()` rules), text roles keep 4.5:1 on their
backgrounds, `utilities.css` matches the `@utility` blocks of `tailwind.css` (regenerate it with
`python3 scripts/utilities.py <style>`), a fixture builds with Tailwind 4 and with Sass, the Tailwind 3 preset
reads only contract tokens, and the plugin's manifests and skills are complete.

To release: bump `version` in `package.json`, commit, tag `v<version>`, push the tag, then
upgrade each app and look at its screens in light and dark.
