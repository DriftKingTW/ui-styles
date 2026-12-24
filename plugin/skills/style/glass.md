# Glass

Content sits on solid surfaces, dialogs included; a few layers float over it as glass: thin,
translucent and blurred, with no drawn edge. Large soft corners, quiet colour, one accent.

## What is glass and what is solid

- **Solid** (`bg-surface`, `rounded-card`, `shadow-card`): cards, grouped lists, forms, everything
  the user reads or edits. A card on the page keeps its hairline edge and soft shadow (both are in
  `--ui-card-shadow`), in dark mode none. A dialog or sheet with a form or real content (an edit
  form, settings, a confirmation) is solid too: `bg-surface` with card corners and `shadow-glass`
  over the dimmed backdrop.
- **Glass**, only for layers that float over content and move with the window, not the page:
  - `glass`: top and tab bars, a sidebar over content, floating toolbars and buttons, menus.
  - `glass-strong`: only a search layer over a dimmed page (a command palette, a phone's search
    results), where the lighter glass turns muddy. Not for bars over photos or bright colour:
    those stay `glass`.
  - `glass-docked`: glass beside the page rather than over it (a sidebar on a wide screen): it
    takes the cards' edge and shadow and reads as one of them.
  - `glass-solid`: the same edge and shadow without the blur, for small layers on top of glass or
    over the page: notices, chips, popovers, tooltips.
- **Never** glass on list rows or cards, glass inside glass (use `glass-solid`), or glass over a
  live canvas or video. Each blurred layer costs GPU time on every frame behind it; keep a screen
  to a handful.

## Readability

- `glass` is thin so what passes under it shows through, photos and maps included: that is the
  point of the style. The blur and saturation keep its text readable there. The tests measure
  `ink` and `ink-soft` on it, and `ink` and `accent` on `glass-chosen`, over the page and its
  cards in light and dark; `glass-strong` is measured over every colour role. Don't thicken a bar because
  something bright can pass under it.
- On glass, text and icons are `ink` or `ink-soft`. The one exception is the chosen item of a
  tab bar or sidebar on glass: its icon and label take the accent, on the `glass-chosen` shape,
  as Apple's tab bars do. Segmented controls are not tabs: they look the same everywhere (see
  Controls), on glass too. It may get fainter over a bright photo; the shape
  still marks it. Nothing else on glass uses accent text; a main action there is a filled pill
  (`bg-accent text-on-accent`). Where a label must stay legible over anything, put it on a filled
  pill or a `glass-solid` chip; don't darken the text alone or thicken the whole bar.
- Menus mark the chosen option with a check mark before it, in `ink`; the text stays `ink`, with
  no accent and no `glass-chosen` shape. Hover and press use `bg-glass-active`.
- Glass has no drawn edge or inner highlight; its shape is the blur and `shadow-glass`. Keep the
  shadow. Where light glass sits on a plain light area and loses its shape, set `--ui-glass-edge`
  (a hairline) in the app, rather than adding highlights or switching to `glass-strong`.
- The surfaces already fall back to solid where blur is missing or the user asks for less
  transparency (`prefers-reduced-transparency`). Don't remove those rules, and don't write
  `backdrop-filter` by hand: use the surfaces.

## Controls

- One shape scale: `rounded-card` for cards and dialogs, `rounded-panel` for panels inside them,
  `rounded-control` for fields and buttons, `rounded-full` for pills; an inner shape is always
  less round than its container.
- Actions as pills; the main one in the accent (`bg-accent text-on-accent`), the rest on `bg-fill`.
- Segmented controls look the same everywhere, on glass and in menus included: a `bg-fill`
  track, the chosen segment raised in solid `bg-segment` with `text-ink`, semibold, and a
  highlight that slides to the new choice. No accent text: in dark, `bg-segment` is a mid grey
  where an accent falls well below 4.5:1. The track keeps them reading as one group.
- The chosen tab or sidebar row on glass is a translucent `bg-glass-chosen` shape (a step darker
  than the glass in light, lighter in dark; deeper than the hover) with `text-accent`, semibold.
  Hover and press on glass use `bg-glass-active`.
- Fields one way per app: either `bg-field` with a `border-field-edge` hairline, or `bg-fill`
  without an edge; a focus ring in the accent either way.
- Check boxes, radios, selects and ranges come styled from the base layer (`rounded-check` is the
  check box's corner); restyle one with a class only when the app's design asks for it.

## Motion

- Presses scale to 0.96 (`press`). Things that appear fade and rise a few pixels (`enter-fade`),
  backdrops only fade (`enter-dim`), dialogs and menus fade and grow (`enter-pop`), with `ease-out-soft`.
  They leave the same way they came: a `<dialog>` or popover by closing, an element that stays by
  getting `hidden`, one the app removes by getting `data-leaving` and being removed after
  `--ui-duration-base` (never take `data-leaving` off as `hidden` goes on: it fades back in
  first). Nothing that appears with motion
  disappears without it;
  a selection that moves (a sliding highlight, a sheet settling) uses `ease-spring`. Transitions
  take the style's default duration; a different one is an app token, not a literal.
- Leaving animates too, shorter than entering. With reduced motion, everything ends at once.
