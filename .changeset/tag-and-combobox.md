---
"uniskin": minor
"@uniskin/shadcn": minor
"@uniskin/daisyui": minor
"@uniskin/bootstrap": minor
"@uniskin/flowbite": minor
"@uniskin/radix": minor
---

Add `ui-tag` with its `ui-tag-remove` control, and `ui-combobox` with its input, trigger, clear, list, option, group, heading and empty parts, in vocabulary v1.34.

Both are CSS only. `ui-tag` is a removable chip with all seven intents, outline and soft styles, sm and lg sizes and disabled and active states; the remove control is a real button the consumer labels. `ui-combobox` is a searchable select that takes the look and states of `ui-select` and the popup look of `ui-command`. The popup opens from `aria-expanded`, `data-open` or `ui-active`, the option highlight comes from `data-highlighted` or `ui-active`, selection from `aria-selected` with a check mark, and the loading state shows a spinner in place of the chevron. Multi-select puts tags inside the field. The consumer supplies the filtering, the keyboard model and the ARIA values.

Bootstrap, Flowbite and Radix Themes define every combination; shadcn and daisyUI define the new components and fall back to the default style for the rest.
