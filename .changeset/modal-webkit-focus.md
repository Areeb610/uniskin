---
"uniskin": patch
"@uniskin/bootstrap": patch
"@uniskin/flowbite": patch
"@uniskin/radix": patch
---

Keep closed `.ui-modal` overlays at `display: none` (with `@starting-style` and `transition-behavior: allow-discrete`) instead of `visibility: hidden`, so native `<dialog>.showModal()` moves focus inside the dialog in WebKit/Safari. Trade-off: browsers that cannot transition `display` on close, Safari among them, now close the modal without a fade.
