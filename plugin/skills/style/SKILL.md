---
name: style
description: How an app takes its look from @driftkingtw/ui-styles — shared token names, one style per app (glass so far), overrides only where the app differs. Use when an app's AGENTS.md names a visual style, when adding or changing colours, corners, shadows, motion or translucent surfaces, when restyling an app, and when moving an app onto a style.
---

# Visual styles

`@driftkingtw/ui-styles` holds visual styles as CSS tokens. Every style sets the same token names
(`contract.json` in the package), so components that use the app's roles never change when the
style does. The `ui` skill covers layout and copy; this one covers the look.

## Which style an app uses

The app's `AGENTS.md` says it in one line, with the version it pins, e.g.
`Visual style: glass (@driftkingtw/ui-styles v0.1.0)`. Read that style's rules below before
changing surfaces, colours, corners or motion. No such line: the app has its own look; follow
the tokens it defines and don't bring a style in unasked.

| Style | Rules |
|---|---|
| glass | [glass.md](glass.md) |

## Using a style

- **Install** from a release tag, like other git dependencies:
  `yarn add -D @driftkingtw/ui-styles@github:DriftKingTW/ui-styles#v<version>` (Yarn 4 needs the
  repository under `approvedGitRepositories` in `.yarnrc.yml`).
- **Tailwind 4**: in `main.css`, after `@import "tailwindcss";`,
  `@import "@driftkingtw/ui-styles/<style>/tailwind.css";` and
  `@custom-variant dark (&:where(.dark, .dark *));`. It maps the tokens to colour, radius,
  shadow, font and easing roles (`bg-surface`, `text-ink-muted`, `rounded-card`, `shadow-glass`,
  `ease-spring`), puts the style's page defaults and native controls in the base layer, and adds
  its utilities (surfaces, motion).
- **Tailwind 3 or Sass**: import `<style>/tokens.css`, `<style>/base.css` and
  `<style>/utilities.css` in the app's CSS or entry file, and add the preset: `presets: [require("@driftkingtw/ui-styles/tailwind3")]`.
  Colours are `var()` references there, so opacity modifiers (`bg-accent/50`) do not apply.
- **Dark mode** is the `.dark` class on `<html>`, set before the first paint from the appearance
  setting (system, light or dark).
- **Override only what the app means to change**, after the import, in both themes when it is
  themed: `:root { --ui-accent: …; --ui-on-accent: …; } .dark { --ui-accent: …; }`. The accent is
  the usual one. Keep text on any colour you set at 4.5:1. A Latin typeface replaces
  `--ui-font-latin` alone (the app loads the font); the CJK faces follow each element's `lang`.
  A dark-only app sets the `.dark` class permanently rather than copying dark values into `:root`.
- **The app's own roles** (chart series, a brand colour, a stage behind a canvas) stay in the app,
  named after what they are for, not added to the style.
- **Base rules have no specificity** (`:where()`): an app restyles a native control with a class,
  not by overriding the base selector.
- **Components use roles, never the `--ui-*` tokens or raw values.** A literal colour, radius,
  shadow, duration or easing in a component is a token that is missing: use the role, or add the
  role to the app. Apps on `@driftkingtw/nuxt-harness` enforce this with its structural checks.

## Changing a style

A change to the package changes every app that upgrades to it, so:

- A new token goes into `contract.json` first, then into every style, in `:root` and `.dark` when
  it is themed; the package's tests fail until all styles have it.
- Utilities are written as `@utility` blocks in `tailwind.css`; `scripts/utilities.py` writes the
  plain classes in `utilities.css`, and the tests fail when it is out of date.
- Text roles stay at 4.5:1 on their backgrounds in both themes; the tests measure it.
- Bump the version and tag it; apps upgrade one at a time and look at their screens in light and
  dark before they merge.
- A new style is a new folder under `styles/` with the same files and a rules file here, added to
  the table above.
