# ui-sidebar QA (December 2026)

Screenshots: six skins by light and dark by 360, 768 and 1280 px (36 images,
not committed under the screenshot policy), written to `docs/qa/sidebar/` by
`apps/playground/scripts/qa-sidebar-shots.mjs`. The sidebar is a layout
container; its links and buttons are native controls whose reachability is
checked by the shared keyboard scan. Checked by
`apps/playground/e2e/sidebar.spec.ts` in the default skin, light and dark,
plus the shared keyboard, axe, contrast, reduced-motion, RTL, prefix and
unit tests.

| Check | Result |
|-------|--------|
| `ui-sidebar` has all seven intents, `ui-outline`/`ui-ghost`/`ui-soft`, `ui-sm`/`ui-lg` and `ui-disabled`; the parts are plain bases | passes in the coverage matrix, emitter tests and skin tests |
| The sidebar is a full-height inline-start column with its own surface and a hairline to the content; `data-placement="end"` flips the dock edge and the hairline | passes in Chromium measurements and in RTL |
| `ui-sidebar-inset` takes the page surface and `min-width: 0` so the main column can shrink | passes |
| Header, footer and groups pad consistently; the footer keeps a top hairline | passes in all six skins |
| `ui-sidebar-label` is a small-caps group heading at at least 4.5:1 | passes in Chromium measurements |
| `ui-sm` < medium < `ui-lg` for width, padding and font size, without inversion | passes in all six skins |
| `ui-outline` keeps the surface and the hairline; `ui-soft` takes a muted surface; `ui-ghost` drops both | passes |
| `ui-disabled` (or `aria-disabled="true"`) fades the whole panel | passes |
| No width animation or transition is introduced | passes |
| axe, all six skins in light and dark | passes with no new allow-list entries |
| Custom prefix | passes in the emitter tests (`uk-sidebar` through `uk-sidebar-label`) |
| Adapter conformance | `checkAdapter` reports 746/746 for Bootstrap, Flowbite and Radix Themes; shadcn and daisyUI define the panel and every part |

## Measured minimum text contrast

Ratios are the lowest measured Chromium result for `ui-sidebar-label`,
composited against the real sidebar surface in each example.

| Skin / mode | Group label |
|-------------|------------:|
| default light | 5.66:1 |
| default dark | 7.49:1 |
| shadcn light | 5.85:1 |
| shadcn dark | 8.80:1 |
| daisyUI light | 6.09:1 |
| daisyUI dark | 7.63:1 |
| Bootstrap light | 5.36:1 |
| Bootstrap dark | 6.17:1 |
| Flowbite light | 6.12:1 |
| Flowbite dark | 7.60:1 |
| Radix Themes light | 5.57:1 |
| Radix Themes dark | 7.48:1 |

## Visual inspection and refinement

The section was inspected at 360, 768 and 1280 px in light and dark across
all six skins. The first label mix (55 % foreground) measured 3.7:1 and was
caught by the shared axe suite; the label now uses the same 68 % mix as
`ui-menu-label`, and the adapters that name a colour use their own muted
recipe at 4.5:1 or better. `data-placement="end"` is emitted as an attribute
selector on the root — an earlier draft forgot the `&` and produced a
descendant selector that the emitter tests caught.

## Notes

- The sidebar owns layout and look only. Collapsing, off-canvas behaviour
  and breakpoints are consumer layout — use `ui-drawer` for an overlay
  panel and ordinary responsive utilities to hide or move the column.
- The hairline is a logical `border-inline-end`; it follows
  `data-placement` and the writing direction automatically.
- Labels are headings for their group, not interactive items — group
  navigation lives in the menu/list classes the consumer composes inside.
