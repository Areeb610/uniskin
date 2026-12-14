# Using Uniskin with a framework

Uniskin is CSS only: the markup is the same everywhere, and your own code sets
the attributes it styles. Each file here builds the same screen (tabs and a
confirm dialog), so you can compare where the JavaScript attaches.

| Framework | File |
|---|---|
| Plain HTML | [plain.html](plain.html) |
| React | [react.jsx](react.jsx) |
| Vue | [vue.vue](vue.vue) |
| Svelte 5 | [svelte.svelte](svelte.svelte) |

What your code is responsible for:

- **Tabs:** `aria-selected` (this is also the active style), a roving
  `tabindex` and the arrow, Home and End keys.
- **Dialog:** call `showModal()`. The browser handles focus and Escape, and a
  `method="dialog"` form closes it without any script.

Set up the styles as in [getting started](../getting-started.md). The full
keyboard and ARIA notes are in [the vocabulary](../vocabulary.md#accessibility).
