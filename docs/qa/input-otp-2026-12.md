# ui-input-otp QA (December 2026)

Screenshots: six skins by light and dark by 360, 768 and 1280 px (36 images,
not committed under the screenshot policy), written to `docs/qa/input-otp/` by
`apps/playground/scripts/qa-input-otp-shots.mjs` with the third cell of the
basic group focused so the ring is visible in every capture. Each cell is a
real `<input>`, so typing, paste and tab stops are native. Checked by
`apps/playground/e2e/input-otp.spec.ts` in the default skin, light and dark,
plus the shared keyboard, axe, contrast, reduced-motion, RTL, prefix and
unit tests.

| Check | Result |
|-------|--------|
| `ui-input-otp` has all seven intents, `ui-sm`/`ui-lg` and `ui-disabled`; the slot and separator parts are plain bases | passes in the coverage matrix, emitter tests and skin tests |
| Adjacent cells overlap their shared border by 1 px and lose the inner radii, like `ui-input-group` children | passes in Chromium measurements |
| Each cell is a fixed square (`--ui-otp-slot`: 2.5 rem in the default and shadcn skins, 2.75 rem in the others; 2 and 3 rem for `ui-sm` and `ui-lg`) with centred tabular digits | passes in all six skins (`input-otp.spec.ts` measures every skin) |
| The focused cell lifts above its neighbours and shows a visible focus ring of at least 3:1 | passes through the shared keyboard suite |
| A filled cell (`data-filled` or `data-state="filled"`) keeps an accent edge; a plain cell keeps the field edge | passes in all six skins |
| Intents recolour the focus border, the caret and the filled-cell edge; unset is the ring colour | passes |
| `aria-invalid="true"` on a cell takes the danger boundary | passes |
| `ui-disabled` (or `aria-disabled="true"`) fades the row; the demo also disables each input so it cannot take focus | passes |
| Cell digits reach at least 4.5:1 against the cell surface | passes in Chromium measurements |
| The separator draws a quiet dash between cell groups (decorative, `aria-hidden`) | passes |
| Cells join correctly right to left | passes |
| axe, all six skins in light and dark | passes with no new allow-list entries |
| Custom prefix | passes in the emitter tests (`uk-input-otp`, `uk-input-otp-slot`, `uk-input-otp-separator` and the nested join selectors) |
| Adapter conformance | `checkAdapter` reports 729/729 for Bootstrap, Flowbite and Radix Themes; shadcn and daisyUI define the component and stay partial adapters elsewhere |

## Measured minimum text contrast

Ratios are the lowest measured Chromium result for a digit cell and the
group label, composited against the real surfaces. The separator is a
decorative dash (`aria-hidden`), reported for completeness only.

| Skin / mode | Cell digit | Label |
|-------------|-----------:|------:|
| default light | 16.48:1 | 5.66:1 |
| default dark | 15.32:1 | 7.49:1 |
| shadcn light | 20.01:1 | 5.85:1 |
| shadcn dark | 19.12:1 | 8.80:1 |
| daisyUI light | 17.72:1 | 6.09:1 |
| daisyUI dark | 14.75:1 | 7.63:1 |
| Bootstrap light | 15.43:1 | 5.36:1 |
| Bootstrap dark | 11.85:1 | 6.17:1 |
| Flowbite light | 17.75:1 | 6.12:1 |
| Flowbite dark | 14.67:1 | 7.60:1 |
| Radix Themes light | 16.29:1 | 5.57:1 |
| Radix Themes dark | 15.15:1 | 7.48:1 |

## Visual inspection and refinement

The section was inspected at 360, 768 and 1280 px in light and dark across
all six skins. The first implementation rang the cell on `:focus` instead of
the vocabulary-wide `:focus-visible` and the shadcn/daisyUI overrides
dropped the ring entirely; the shared keyboard suite caught both. The final
defs use each skin's own field-focus recipe: the default outline at a −1 px
offset so it sits inside the joined row, Bootstrap/Flowbite/Radix `fieldRing`
shadows, the shadcn 3 px 50 % ring and the daisyUI 2 px accent outline.

## Notes

- The row is a `role="group"` with an accessible name; `aria-label` on a
  role-less `<div>` is prohibited markup and trips axe's
  `aria-prohibited-attr` rule.
- Cells join by margin overlap, not by removing borders: a focused cell can
  therefore keep a complete 1 px edge and lift with `z-index`.
- There is deliberately no JS. Consumers slice the value into cells or drive
  a headless OTP input that renders these classes; `data-filled` only needs
  to be set on cells that hold a digit.
- `aria-disabled` on the row is presentation only — disable each
  `<input>` too, or the cells stay focusable.
