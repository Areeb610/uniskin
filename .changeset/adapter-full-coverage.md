---
"@uniskin/shadcn": minor
"@uniskin/daisyui": minor
---

Fill the shadcn and daisyUI adapters so `checkAdapter` reports the complete
vocabulary:
every documented component and modifier is now declared by the adapter.
Where the default look already fits the skin the slot is declared empty, so
those combinations render as before; the defs listed below are the ones that
change what you see. shadcn gains real defs for
`ui-modal`, `ui-slider`, `ui-pagination`, `ui-breadcrumb`, `ui-separator`,
`ui-dropdown` and the combobox sub-parts, plus `--ui-success`,
`--ui-warning` and `--ui-info` tokens so the full intent range is
first-class under the skin. daisyUI gains real defs for `ui-tabs`,
`ui-modal`, `ui-slider`, `ui-pagination`, `ui-breadcrumb`, `ui-separator`
(divider), `ui-time-picker`, `ui-tag-remove`, the accordion/collapsible
panels and the combobox sub-parts, mapped onto `--color-*`, `radius-box`,
`radius-field` and `--size-selector`/`--size-field` variables.
