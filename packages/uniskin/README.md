# uniskin

One semantic class vocabulary, swappable Tailwind CSS v4 UI skins.

**1.0:** the public surface is stable under semver ([policy](https://github.com/Munawarhussain729/uniskin/blob/main/docs/stability.md), [upgrading from 0.x](https://github.com/Munawarhussain729/uniskin/blob/main/docs/migrating.md)).

[Live demo](https://uniskin-css.vercel.app) · [Skin builder](https://uniskin-css.vercel.app/builder/) · [GitHub](https://github.com/Munawarhussain729/uniskin)

Write `ui-button ui-primary` once, in plain HTML, React, Vue, PHP or anything
else. Pick an **adapter** in your CSS to decide how it looks: the built-in
default; a shadcn/ui, daisyUI, Bootstrap, Flowbite or Radix Themes look; or
your own. Switching adapters needs **zero markup changes**. The output is
CSS only, with no runtime JavaScript.

```css
@import "tailwindcss";
@plugin "uniskin" { adapter: "shadcn"; }   /* or "daisyui", "bootstrap", "flowbite", "radix", or "./my-adapter.js" */
```

```html
<button class="ui-button ui-primary ui-outline ui-sm">Save</button>
```

## Install

The quickest way is the CLI. It detects your package manager and Tailwind v4
stylesheet, installs the packages and adds the `@plugin` line for you:

```sh
npx uniskin init
# or choose the skin up front
npx uniskin init --adapter shadcn --yes
```

Or install by hand:

```sh
npm install uniskin                 # core plugin + built-in default skin
npm install @uniskin/shadcn         # optional: shadcn/ui look
npm install @uniskin/daisyui daisyui  # optional: daisyUI look
npm install @uniskin/bootstrap       # optional: Bootstrap look
npm install @uniskin/flowbite        # optional: Flowbite look
npm install @uniskin/radix           # optional: Radix Themes look
```

Then add the `@plugin` line to your Tailwind entry CSS (see above).

Requires **tailwindcss 4.3.3 or newer**, on Node 20 or 22.

## Plugin options

```css
@plugin "uniskin" {
  adapter: "shadcn";   /* "default" | "shadcn" | "daisyui" | "bootstrap" | "flowbite" | "radix" | package name | "./path.js" */
  prefix: "ui";        /* class prefix: ui-button, or uk-button with prefix "uk" */
  dark: "media";       /* "media" | "class" | false */
  primary: #7c3aed;    /* optional; unset keeps the adapter's own */
}
```

| Option    | Default     | What it does |
|-----------|-------------|--------------|
| `adapter` | `"default"` | Which skin to use. A relative path or package name resolves from the stylesheet that declared `@plugin`. |
| `prefix`  | `"ui"`      | Class prefix for every class and keyframe. |
| `dark`    | `"media"`   | `"media"`: `.dark` / `[data-theme="dark"]` plus `prefers-color-scheme: dark`. `"class"`: only the class or attribute. `false`: no dark tokens. |
| `debug`   | `false`     | Print the full list of slots an adapter leaves to the default style. Also enabled by `UNISKIN_DEBUG=1`. |
| `primary` | adapter's   | Primary colour: hex, `rgb()`, `hsl()` or `oklch()`. Foreground, hover, soft and focus ring follow it. |
| `primary-foreground` | by contrast | Text colour on `primary`. Required when `primary` is a `var()` or a named colour. |

Tailwind utilities override Uniskin classes, including their hover and state
styles, so pair `bg-blue-600` with `hover:bg-blue-700` or `hover:brightness-90`.

`primary-foreground` by contrast means `primary: #2275FC` gets black text (white
is 4.18:1, below WCAG AA). CSS linters may flag these options as unknown
properties. See [getting started](https://github.com/Munawarhussain729/uniskin/blob/main/docs/getting-started.md)
for both, and for custom intents.

If your theme sets variables such as `--primary` on a wrapper rather than on
`:root`, add `data-ui-theme` to that element (`data-<prefix>-theme` with a custom
prefix) so the components inside follow it.

## Vocabulary

| Kind       | Classes |
|------------|---------|
| Components | `ui-button`, `ui-button-group`, `ui-toggle`, `ui-toggle-group`, `ui-command`, `ui-link`, `ui-file`, `ui-input`, `ui-textarea`, `ui-select`, `ui-input-group`, `ui-checkbox`, `ui-radio`, `ui-switch`, `ui-field`, `ui-card`, `ui-badge`, `ui-alert`, `ui-modal`, `ui-tabs`, `ui-table`, `ui-accordion`, `ui-collapsible`, `ui-progress`, `ui-tooltip`, `ui-toast`, `ui-dropdown`, `ui-menu`, `ui-list`, `ui-stat`, `ui-empty`, `ui-steps`, `ui-navbar`, `ui-avatar`, `ui-skeleton`, `ui-skeleton-text`, `ui-skeleton-circle`, `ui-spinner`, `ui-popover`, `ui-hover-card`, `ui-kbd`, `ui-separator`, `ui-breadcrumb`, `ui-pagination`, `ui-slider`, `ui-scroll-area`, `ui-aspect-ratio`, `ui-carousel`, `ui-menubar`, `ui-calendar`, `ui-rating`, `ui-tree`, `ui-timeline`, `ui-dropzone` |
| Parts      | `ui-input-addon`, `ui-field-label`, `ui-field-hint`, `ui-field-error`, `ui-card-header`, `ui-card-body`, `ui-card-footer`, `ui-modal-box`, `ui-tab`, `ui-table-wrap`, `ui-accordion-item`, `ui-accordion-trigger`, `ui-accordion-panel`, `ui-collapsible-trigger`, `ui-collapsible-panel`, `ui-hover-card-content`, `ui-command-input`, `ui-command-list`, `ui-command-group`, `ui-command-heading`, `ui-command-item`, `ui-command-shortcut`, `ui-command-empty`, `ui-tooltip-anchor`, `ui-toast-region`, `ui-menu-item`, `ui-menu-label`, `ui-menu-separator`, `ui-list-item`, `ui-stat-label`, `ui-stat-value`, `ui-stat-hint`, `ui-empty-title`, `ui-empty-description`, `ui-empty-actions`, `ui-step`, `ui-navbar-inner`, `ui-navbar-brand`, `ui-navbar-nav`, `ui-navbar-link`, `ui-navbar-actions`, `ui-pagination-item`, `ui-carousel-track`, `ui-carousel-slide`, `ui-carousel-prev`, `ui-carousel-next`, `ui-carousel-dots`, `ui-carousel-dot`, `ui-menubar-trigger`, `ui-calendar-header`, `ui-calendar-title`, `ui-calendar-nav`, `ui-calendar-grid`, `ui-calendar-day`, `ui-rating-star`, `ui-tree-group`, `ui-tree-item`, `ui-timeline-item`, `ui-timeline-marker`, `ui-timeline-content`, `ui-timeline-time`, `ui-timeline-title`, `ui-timeline-body`, `ui-dropzone-icon`, `ui-dropzone-title`, `ui-dropzone-hint`, `ui-dropzone-input`, `ui-dropzone-file` |
| Intent     | `ui-primary`, `ui-secondary`, `ui-success`, `ui-warning`, `ui-danger`, `ui-info`, `ui-dark` |
| Style      | `ui-outline`, `ui-ghost`, `ui-soft` (solid is the default) |
| Size       | `ui-sm`, `ui-lg` (medium is the default) |
| State      | `ui-disabled`, `ui-loading`, `ui-active` |

- Intents and styles combine freely: `ui-danger ui-outline`.
- Modifiers compile to compound selectors (`.ui-button.ui-primary`), so
  `ui-outline` on a button and on a card can look completely different.
- States also style their native equivalents: `ui-disabled` matches
  `:disabled` and `[aria-disabled="true"]`, `ui-loading` matches
  `[aria-busy="true"]`, `ui-active` matches `[aria-selected="true"]` and
  `[aria-pressed="true"]`.
- Every interactive component has `:focus-visible` styling, and animations
  respect `prefers-reduced-motion`.

Classes are emitted on demand from Tailwind's automatic content detection, the
same scanning that finds `p-4` finds `ui-button`. Per-component markup,
modifiers and accessibility notes are in the
[vocabulary reference](https://github.com/Munawarhussain729/uniskin/blob/main/docs/vocabulary.md).

## Write your own adapter

An adapter overrides only what it wants; everything else falls back to the
default skin.

```ts
// my-adapter.ts
import { defineAdapter } from "uniskin/adapter";

export default defineAdapter({
  name: "acme",
  tokens: { "--ui-primary": "rebeccapurple" },
  components: {
    button: {
      base: { "border-radius": "999px" },
      styles: { outline: { "border-width": "2px" } },
    },
  },
});
```

```css
@plugin "uniskin" { adapter: "./my-adapter.ts"; }
```

`npx uniskin new-adapter <name>` scaffolds one, and `checkAdapter` from
`uniskin/conformance` reports which components and modifiers an adapter still
leaves to the default skin. See the
[adapter guide](https://github.com/Munawarhussain729/uniskin/blob/main/docs/writing-adapters.md).

## Documentation

- [Getting started](https://github.com/Munawarhussain729/uniskin/blob/main/docs/getting-started.md)
- [CLI reference](https://github.com/Munawarhussain729/uniskin/blob/main/docs/cli.md)
- [Vocabulary reference](https://github.com/Munawarhussain729/uniskin/blob/main/docs/vocabulary.md)
- [Writing adapters](https://github.com/Munawarhussain729/uniskin/blob/main/docs/writing-adapters.md)
- [Stability and support policy](https://github.com/Munawarhussain729/uniskin/blob/main/docs/stability.md)
- [Upgrading to 1.0](https://github.com/Munawarhussain729/uniskin/blob/main/docs/migrating.md)
- [Changelog](https://github.com/Munawarhussain729/uniskin/blob/main/packages/uniskin/CHANGELOG.md)

## License

MIT
