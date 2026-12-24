// Tailwind 3 preset: the same roles as tailwind.css gives Tailwind 4, read from the style's tokens.
// In tailwind.config.js: presets: [require("@driftkingtw/ui-styles/tailwind3")], darkMode: "class".
// Import a style's tokens.css, base.css and utilities.css in the app's CSS or entry.
// Colours are var() references, so opacity modifiers (bg-accent/50) do not apply to them.
const role = (name) => `var(--ui-${name})`;

module.exports = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: role("canvas"),
        surface: { DEFAULT: role("surface"), subtle: role("surface-subtle"), muted: role("surface-muted") },
        fill: role("fill"),
        field: { DEFAULT: role("field"), edge: role("field-edge") },
        segment: role("segment"),
        line: { DEFAULT: role("line"), subtle: role("line-subtle"), strong: role("line-strong"), hover: role("line-hover") },
        ink: { DEFAULT: role("ink"), soft: role("ink-soft"), muted: role("ink-muted"), faint: role("ink-faint") },
        accent: role("accent"),
        "on-accent": role("on-accent"),
        danger: { DEFAULT: role("danger"), soft: role("danger-soft") },
        warning: { DEFAULT: role("warning"), soft: role("warning-soft") },
        success: { DEFAULT: role("success"), soft: role("success-soft") },
        info: { DEFAULT: role("info"), soft: role("info-soft") },
        scrim: role("scrim"),
        glass: { DEFAULT: role("glass"), strong: role("glass-strong"), edge: role("glass-edge"), active: role("glass-active"), chosen: role("glass-chosen") },
      },
      borderRadius: {
        card: role("radius-card"),
        panel: role("radius-panel"),
        control: role("radius-control"),
        thumb: role("radius-thumb"),
        kbd: role("radius-kbd"),
        check: role("radius-check"),
      },
      fontFamily: { sans: [role("font-sans")], mono: [role("font-mono")] },
      boxShadow: { card: role("card-shadow"), glass: role("glass-shadow") },
      transitionTimingFunction: { standard: role("ease-standard"), "out-soft": role("ease-out-soft"), spring: role("ease-spring") },
      transitionDuration: { fast: role("duration-fast"), base: role("duration-base"), DEFAULT: role("duration-base") },
    },
  },
};
