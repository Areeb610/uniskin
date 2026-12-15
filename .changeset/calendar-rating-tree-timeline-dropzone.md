---
"uniskin": minor
"@uniskin/shadcn": minor
"@uniskin/daisyui": minor
"@uniskin/bootstrap": minor
"@uniskin/flowbite": minor
"@uniskin/radix": minor
---

Add `ui-calendar`, `ui-rating`, `ui-tree`, `ui-timeline` and `ui-dropzone` with their parts, in vocabulary v1.33.

All five are CSS only. `ui-calendar` draws a month grid whose day states come from `aria-pressed`, `aria-current`, `data-range`, `data-outside` and `data-marker`; the consumer supplies the dates and the behaviour. `ui-rating` is a read-only star display driven by `--ui-rating-value` (half steps included) or an interactive control built from native radios. `ui-tree` is ARIA tree markup with indentation, expand chevrons from `<details>` or `aria-expanded`, optional connector lines and selected rows. `ui-timeline` is an ordered event list with vertical, horizontal and alternating layouts, intent-coloured markers and RTL support. `ui-dropzone` is a file-drop region whose native file input fills it, with drag-over, invalid and disabled states and a file list row.

Bootstrap, Flowbite and Radix Themes define all 465 of 465 combinations; shadcn and daisyUI define the new components and fall back to the default style for the rest.
