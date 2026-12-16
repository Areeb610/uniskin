# Recipe: chart palettes

The chart series colours are design tokens, not component styles, so a
charting library — SVG, canvas or headless — reads the same palette the
rest of the page uses. Every adapter ships eight series colours plus a
muted series and a grid hairline, each redefined for dark mode.

## The tokens

| Token | Use |
| ----- | --- |
| `--ui-chart-1` … `--ui-chart-8` | Series marks: fills, strokes, dots |
| `--ui-chart-muted` | De-emphasised or comparison data |
| `--ui-chart-grid` | Hairline rules and grid lines |

Each mark colour keeps at least 3:1 against `--ui-surface` in both
modes. Colours beyond the eighth series repeat the cycle — or combine
`--ui-chart-N` with `color-mix` toward the surface for tints.

## Reading the tokens

Any element inside the themed root resolves them; read the computed
value once and hand it to the chart's config:

```js
const probe = document.createElement("span");
probe.style.setProperty("color", `var(${name})`);
document.body.append(probe);
const resolved = getComputedStyle(probe).color;
probe.remove();
```

For inline SVG there is no lookup needed — reference the variables
directly in presentation styles:

```html
<svg viewBox="0 0 320 170" role="img" aria-labelledby="chart-title">
  <title id="chart-title">Signups over five days</title>
  <line x1="0" y1="150" x2="320" y2="150" style="stroke: var(--ui-chart-grid)"/>
  <rect x="28" y="70" width="44" height="80" style="fill: var(--ui-chart-1)"/>
  <rect x="28" y="95" width="44" height="55" style="fill: var(--ui-chart-muted)"/>
  <polyline points="50,110 110,95 170,100"
            style="fill: none; stroke: var(--ui-chart-3); stroke-width: 2"/>
</svg>
```

For canvas-based charts the tokens must be resolved to concrete colours
first — resolve them from `getComputedStyle` as above, and re-resolve
when the theme changes:

```js
function chartPalette() {
  const probe = document.createElement("span");
  document.body.append(probe);
  const read = (name) => {
    probe.style.color = "";
    probe.style.setProperty("color", `var(${name})`);
    return getComputedStyle(probe).color;
  };
  const palette = {
    series: Array.from({ length: 8 }, (_, i) => read(`--ui-chart-${i + 1}`)),
    muted: read("--ui-chart-muted"),
    grid: read("--ui-chart-grid"),
  };
  probe.remove();
  return palette;
}
```

Re-run `chartPalette()` (and re-render) when the mode flips — for
example on a `MutationObserver` watching `class`/`data-theme` on the
root element, or on a `change` listener for
`matchMedia("(prefers-color-scheme: dark)")`.

## Legend and tooltip

`ui-chart-legend` assigns `--ui-chart-c` to its items in document order
— list the series in the same order the marks use `chart-1..8` and the
swatches match automatically. Pin `--ui-chart-c` on an item for a
different series (or the muted one):

```html
<div class="ui-chart-legend">
  <span><i class="ui-chart-swatch"></i> This week</span>
  <span style="--ui-chart-c:var(--ui-chart-muted)"><i class="ui-chart-swatch"></i> Last week</span>
  <span style="--ui-chart-c:var(--ui-chart-3)"><i class="ui-chart-swatch" data-shape="circle"></i> Target</span>
</div>
```

`ui-chart-tooltip` is the data-point surface — it is absolutely
positioned inside the nearest positioned ancestor and the consumer owns
placement and visibility:

```html
<div class="ui-chart-tooltip" style="top: 3.5rem; inset-inline-start: 14rem">
  38 signups — Wed
</div>
```

Hide it with the `hidden` attribute; `[hidden]` always wins over the
base styles.

## Accessibility

- Give the chart a text alternative: `role="img"` plus a `<title>` on
  inline SVG, or a visually-hidden summary next to a canvas. The legend
  is a key, not a data table — screen reader users still need the data.
- Never encode information in colour alone. For single-hue charts pair
  each series with its legend label; for line charts vary markers or
  dashes in addition to hue.
