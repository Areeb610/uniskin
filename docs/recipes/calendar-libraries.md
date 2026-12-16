# Recipe: full-page calendar libraries

A full-page calendar library renders its own month grid, events and
navigation — it needs its theme variables pointed at the UniSkin tokens
so it follows the active skin and dark mode. The map below is complete:
paste it after the library's stylesheet, then substitute the library's
actual variable names.

Two shapes of integration, in order of preference:

1. **The library exposes CSS variables** — remap them once on `:root`
   (or on the element that wraps the calendar).
2. **A look has no variable** — override the library's selector and set
   the property to the UniSkin token.

Every `var(--ui-*)` below is a public token the default theme and every
adapter declare; `color-mix` keeps the derived shades legible in both
modes without extra work.

## The variable map

```css
/* Calendar library ↔ UniSkin token map.
   Rename --cal-* to the library's real variable names. The values are
   what matters: every right-hand side is a UniSkin token or a mix of two. */
:root {
  /* frame */
  --cal-font: var(--ui-font-sans);
  --cal-bg: var(--ui-surface);
  --cal-fg: var(--ui-surface-fg);
  --cal-border: var(--ui-border);
  --cal-radius: var(--ui-radius);
  --cal-fg-muted: color-mix(in oklab, var(--ui-surface-fg) 60%, var(--ui-surface));
  --cal-bg-subtle: var(--ui-surface-muted);

  /* navigation buttons and the hovered day cell */
  --cal-hover-bg: var(--ui-surface-muted);
  --cal-focus-ring: var(--ui-ring);

  /* weekday header and out-of-month cells — quieter than body text */
  --cal-weekday-fg: color-mix(in oklab, var(--ui-surface-fg) 60%, var(--ui-surface));
  --cal-outside-fg: color-mix(in oklab, var(--ui-surface-fg) 40%, var(--ui-surface));

  /* the selected day and today's marker */
  --cal-selected-bg: var(--ui-primary);
  --cal-selected-fg: var(--ui-primary-fg);
  --cal-today: var(--ui-primary);
  /* a softer variant for range fills and multi-day spans */
  --cal-range-bg: color-mix(in oklab, var(--ui-primary) 12%, var(--ui-surface));
  --cal-range-fg: var(--ui-surface-fg);

  /* events: intent fills and their on-colours */
  --cal-event-bg: var(--ui-primary);
  --cal-event-fg: var(--ui-primary-fg);
  --cal-event-success-bg: var(--ui-success);
  --cal-event-success-fg: var(--ui-success-fg);
  --cal-event-warning-bg: var(--ui-warning);
  --cal-event-warning-fg: var(--ui-warning-fg);
  --cal-event-danger-bg: var(--ui-danger);
  --cal-event-danger-fg: var(--ui-danger-fg);
  --cal-event-info-bg: var(--ui-info);
  --cal-event-info-fg: var(--ui-info-fg);
  --cal-event-muted-bg: var(--ui-surface-muted);
  --cal-event-muted-fg: var(--ui-surface-fg);

  /* disabled days and the busy overlay while a view loads */
  --cal-disabled-fg: color-mix(in oklab, var(--ui-surface-fg) 40%, var(--ui-surface));
  --cal-loading-overlay: var(--ui-overlay-soft);
}
```

Dark mode needs nothing extra — the tokens flip with the skin's own
`darkTokens` block.

## When a look has no variable

Some states only exist as classes. Override the selector instead of
forking the stylesheet — the same tokens apply:

```css
/* today keeps a ring, selection keeps a fill — never colour alone */
.cal-day[data-today] {
  outline: 2px solid var(--cal-today);
  outline-offset: -2px;
}
.cal-day[aria-selected="true"] {
  background-color: var(--cal-selected-bg);
  color: var(--cal-selected-fg);
}
.cal-day[aria-disabled="true"],
.cal-day:disabled {
  color: var(--cal-disabled-fg);
  text-decoration: line-through;
}
.cal-day:focus-visible,
.cal-nav button:focus-visible {
  outline: 2px solid var(--cal-focus-ring);
  outline-offset: 2px;
}
```

## Sizing

Let the library lay out; feed it UniSkin's type scale where it accepts
dimensions — `--cal-font-size: var(--ui-text-md)` (and `var(--ui-text-sm)`
for the weekday header) keeps a library calendar on the same rhythm as
`ui-calendar` on one page.
