---
"uniskin": minor
"@uniskin/shadcn": minor
"@uniskin/daisyui": minor
"@uniskin/bootstrap": minor
"@uniskin/flowbite": minor
"@uniskin/radix": minor
---

Add `ui-scroll-area`, `ui-aspect-ratio`, `ui-carousel` (with its track, slide,
prev, next, dots and dot parts) and `ui-menubar` (with `ui-menubar-trigger`)
in vocabulary v1.29.

- `ui-scroll-area` is a bounded scroll region with thin themed scrollbars, a
  horizontal variant via `data-orientation` and optional edge hints via
  `data-hints`. It is CSS only; the consumer makes it focusable and labelled.
- `ui-aspect-ratio` holds a ratio from `--ui-aspect-ratio` (or the pair
  `--ui-aspect-w` and `--ui-aspect-h`, default 16 / 9) and crops its media
  child, or contains it with `data-fit="contain"`.
- `ui-carousel` is a horizontal scroll-snap carousel. The track is a native
  scroller that works without script; `--ui-carousel-peek` shows a sliver of
  the next slide. Controls and dots are wired by the consumer. Reduced motion
  turns off its smooth scrolling.
- `ui-menubar` is a horizontal application menu bar. Triggers open the
  existing `ui-dropdown` and `ui-menu` panels, and the open state is shown by
  `aria-expanded`, with a caret. Keyboard behaviour is the consumer's.

`ui-navbar-link` now resets button chrome, so a `<button>` can serve as a
navigation flyout trigger. `ui-menu-separator` gains a vertical form for
`aria-orientation="vertical"`.

Bootstrap, Flowbite and Radix Themes define every component: `checkAdapter`
reports 424 of 424 combinations for each.
