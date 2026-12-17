---
"uniskin": minor
"@uniskin/shadcn": minor
"@uniskin/daisyui": minor
"@uniskin/bootstrap": minor
"@uniskin/flowbite": minor
"@uniskin/radix": minor
---

Add `ui-input-otp` with its `ui-input-otp-slot` and `ui-input-otp-separator`
parts (vocabulary v1.39): a row of joined single-character cells for
one-time codes, like `ui-input-group` children. Each cell is a real
`<input>` (or a headless OTP input rendering these classes), so typing,
paste and the keyboard stay native. All seven intents recolour the focus
border, the caret and the filled-cell edge; `ui-sm`/`ui-lg` size the cells;
`ui-disabled`/`aria-disabled` fades the row; `data-filled` (or
`data-state="filled"`) marks progress and `aria-invalid` takes the danger
boundary. `--ui-otp-slot` is the component hook. Every built-in adapter
defines the component.
