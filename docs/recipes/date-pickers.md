# Recipe: popup date and time pickers

A popup picker renders a floating panel — a day grid, a month/year
strip, sometimes a time column — inside an overlay it positions itself.
Its surface, grid and inputs should read as the same skin as the
components around it: remap the library's variables to UniSkin tokens
after loading its stylesheet, and override selectors for the looks that
have no variable.

The map below is complete for a representative picker surface; rename
the `--dp-*` names to whatever the library ships. Every right-hand side
is a UniSkin token or a mix of two, so dark mode comes along for free.

## The variable map

```css
/* Popup picker ↔ UniSkin token map. */
:root {
  /* the floating panel — same surface, border, radius and shadow as a
     popover */
  --dp-font: var(--ui-font-sans);
  --dp-bg: var(--ui-surface);
  --dp-fg: var(--ui-surface-fg);
  --dp-border: var(--ui-border);
  --dp-radius: var(--ui-radius);
  --dp-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  /* the dim page behind a modal picker */
  --dp-overlay: var(--ui-overlay);

  /* header: month/year title and prev/next buttons */
  --dp-header-fg: var(--ui-surface-fg);
  --dp-nav-hover-bg: var(--ui-surface-muted);
  --dp-nav-fg: var(--ui-surface-fg);

  /* the day grid */
  --dp-day-fg: var(--ui-surface-fg);
  --dp-day-hover-bg: var(--ui-surface-muted);
  --dp-weekday-fg: color-mix(in oklab, var(--ui-surface-fg) 60%, var(--ui-surface));
  --dp-outside-fg: color-mix(in oklab, var(--ui-surface-fg) 40%, var(--ui-surface));
  --dp-today: var(--ui-primary);
  --dp-selected-bg: var(--ui-primary);
  --dp-selected-fg: var(--ui-primary-fg);
  --dp-range-bg: color-mix(in oklab, var(--ui-primary) 12%, var(--ui-surface));
  --dp-range-fg: var(--ui-surface-fg);
  --dp-disabled-fg: color-mix(in oklab, var(--ui-surface-fg) 40%, var(--ui-surface));
  --dp-focus-ring: var(--ui-ring);

  /* the time column and its fields */
  --dp-field-bg: var(--ui-surface);
  --dp-field-fg: var(--ui-surface-fg);
  --dp-field-border: color-mix(in oklab, var(--ui-surface-fg) 55%, var(--ui-surface));
  --dp-field-radius: var(--ui-radius);
  --dp-time-selected-bg: var(--ui-primary);
  --dp-time-selected-fg: var(--ui-primary-fg);
  --dp-scrollbar: color-mix(in oklab, var(--ui-surface-fg) 40%, var(--ui-surface));
}
```

## Selector overrides

For looks that exist only as classes — today, selection, disabled and
focus — the same tokens under the library's selectors:

```css
.dp-day[data-today] {
  outline: 2px solid var(--dp-today);
  outline-offset: -2px;
}
.dp-day[aria-selected="true"],
.dp-time-item[aria-selected="true"] {
  background-color: var(--dp-selected-bg);
  color: var(--dp-selected-fg);
}
/* the middle of a chosen range reads as a band, not a row of fills */
.dp-day[data-range="middle"] {
  background-color: var(--dp-range-bg);
  color: var(--dp-range-fg);
}
.dp-day[aria-disabled="true"],
.dp-day:disabled,
.dp-time-item[aria-disabled="true"] {
  color: var(--dp-disabled-fg);
  text-decoration: line-through;
}
.dp-day:focus-visible,
.dp-nav button:focus-visible,
.dp-time-item:focus-visible {
  outline: 2px solid var(--dp-focus-ring);
  outline-offset: 2px;
}
/* panel drop shadow on whatever container the library positions */
.dp-panel {
  box-shadow: var(--dp-shadow);
}
```

## Details that matter

- **Positioning stays the library's.** The recipe only re-skins; flip
  animation, collision handling and the panel's `position` belong to the
  picker.
- **Today and selected need distinct cues.** Selection is a fill, today
  is a ring — a user can tell "selected Wednesday" from "today is
  Wednesday" without reading a tooltip.
- **The scrim is `--ui-overlay`**, the same token `ui-modal` and
  `ui-drawer` use, so a modal picker dims the page identically.
- **Round the panel, square the cells.** `--ui-radius` on the panel
  matches popovers and cards; day cells can stay square or take
  `calc(var(--ui-radius) * 0.75)` to match the tooltip-ish feel of the
  surrounding skin.
