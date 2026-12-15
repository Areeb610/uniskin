---
"uniskin": minor
"@uniskin/shadcn": minor
"@uniskin/daisyui": minor
"@uniskin/bootstrap": minor
"@uniskin/flowbite": minor
"@uniskin/radix": minor
---

- New `primary` and `primary-foreground` plugin options, and `--primary` /
  `--primary-foreground` on `uniskin init`, which prints the foreground it picked
  and its contrast ratio. Unset, each adapter keeps its own colour.
- Tailwind utilities now override uniskin rules: they are emitted in a `uniskin`
  sublayer of `utilities`. **Behaviour change:** a utility such as `bg-blue-600`
  now also wins over that property's hover and state styles; add `hover:bg-*` or
  `hover:brightness-90` for hover feedback.
- New `data-ui-theme` attribute: token aliases such as `hsl(var(--primary))`
  resolve again on the element that carries it, so scoped themes reach components.
- shadcn: primary and danger hover follow `--ui-primary` / `--ui-danger` (and their
  `-hover` pins). **Visual change:** the default dark-mode danger hover is lighter.
