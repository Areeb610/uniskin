import { defineAdapter } from "uniskin/adapter";

/* shadcn text fields: h-9, shadow-xs, 3px ring at 50% on focus */
const field = {
  padding: "0.25rem 0.75rem",
  "font-size": "0.875rem",
  "border-color": "var(--ui-field-c, hsl(var(--input)))",
  "border-radius": "calc(var(--radius) - 2px)",
  "background-color": "transparent",
  "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  "&:hover": { "border-color": "var(--ui-field-c, hsl(var(--input)))" },
  "&:focus-visible": {
    "border-color": "var(--ui-field-c, var(--ui-brand, hsl(var(--ring))))",
    "box-shadow": "0 0 0 3px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
  },
};
const fieldHeights = {
  base: { height: "2.25rem" },
  sizes: {
    sm: { height: "2rem", "font-size": "0.8125rem" },
    lg: { height: "2.5rem", "font-size": "0.9375rem" },
  },
};

/* shadcn alert: card-like by default; intents keep their own border color
   unless a style sets its own (guarded so emission order never decides) */
const alertIntent = { "&:not(.ui-soft):not(.ui-ghost)": { "border-color": "var(--ui-c)" } };

/* Map Uniskin tokens onto the shadcn variables. These are var() aliases, so they
   are repeated inside the dark scope to re-resolve against the dark palette. */
const uiMap = {
  "--ui-primary": "hsl(var(--primary))",
  "--ui-primary-fg": "hsl(var(--primary-foreground))",
  "--ui-secondary": "hsl(var(--secondary))",
  "--ui-secondary-fg": "hsl(var(--secondary-foreground))",
  "--ui-danger": "hsl(var(--destructive))",
  "--ui-danger-fg": "hsl(var(--destructive-foreground))",
  /* shadcn has no success/warning tokens — those stay on Uniskin's
     defaults (documented fallback behaviour) */
  "--ui-neutral": "var(--ui-brand, hsl(var(--primary)))",
  "--ui-neutral-fg": "var(--ui-brand-fg, hsl(var(--primary-foreground)))",
  /* categorical chart palette onto the --chart-* variables (the classic
     five plus three more hues the scale doesn't ship) */
  "--ui-chart-1": "hsl(var(--chart-1))",
  "--ui-chart-2": "hsl(var(--chart-2))",
  "--ui-chart-3": "hsl(var(--chart-3))",
  "--ui-chart-4": "hsl(var(--chart-4))",
  "--ui-chart-5": "hsl(var(--chart-5))",
  "--ui-chart-6": "hsl(var(--chart-6))",
  "--ui-chart-7": "hsl(var(--chart-7))",
  "--ui-chart-8": "hsl(var(--chart-8))",
  "--ui-chart-muted": "hsl(var(--muted-foreground))",
  "--ui-chart-grid": "hsl(var(--border))",
  "--ui-neutral-soft": "hsl(var(--accent))",
  "--ui-neutral-soft-fg": "hsl(var(--accent-foreground))",
  "--ui-surface": "hsl(var(--card))",
  "--ui-surface-fg": "hsl(var(--card-foreground))",
  "--ui-surface-muted": "hsl(var(--muted))",
  "--ui-border": "hsl(var(--border))",
  "--ui-ring": "hsl(var(--ring))",
  "--ui-radius": "var(--radius)",
  /* shadcn's secondary is already a soft tint: use it (and its foreground)
     as the soft look so ui-secondary ui-soft stays above WCAG AA */
  "--ui-secondary-soft": "hsl(var(--secondary))",
  "--ui-secondary-soft-fg": "hsl(var(--secondary-foreground))",
  /* shadcn's destructive is ~3.6:1 as text on white: error messages and
     invalid borders use a deeper red (>= 4.5:1; dark mode pins a lighter one) */
  "--ui-danger-text": "hsl(0 72% 42%)",
  "--ui-dark": "hsl(var(--foreground))",
  "--ui-dark-fg": "hsl(var(--background))",
};

/**
 * shadcn/ui visual style for Uniskin — pure CSS, no React, no Radix.
 *
 * Emits shadcn's own CSS variables (`--primary`, `--radius`, `--ring`…)
 * on :root in their classic HSL-channel form, then maps Uniskin's tokens
 * onto them. Users can re-theme by overriding the shadcn variables they
 * already know.
 */
/* the arc already follows the intent colour; stating it makes the slot explicit */
const spinnerIntent = { "--ui-spinner-color": "var(--ui-c-text)" };

/* sizes are variables so consumers can still pin --ui-skeleton-w/-h inline */
const skeletonSizes = {
  sm: { "--ui-skeleton-h": "0.75rem" },
  lg: { "--ui-skeleton-h": "1.5rem" },
};
const skeletonTextSizes = {
  sm: { "--ui-skeleton-h": "0.75em" },
  lg: { "--ui-skeleton-h": "1.25em" },
};
const skeletonCircleSizes = {
  sm: { "--ui-skeleton-w": "1.75rem" },
  lg: { "--ui-skeleton-w": "3.5rem" },
};

export default defineAdapter({
  name: "shadcn",
  darkTokens: {
    /* shadcn/ui canonical dark theme (HSL channels) */
    "--background": "222.2 84% 4.9%",
    "--foreground": "210 40% 98%",
    "--card": "222.2 84% 4.9%",
    "--card-foreground": "210 40% 98%",
    "--primary": "210 40% 98%",
    "--primary-foreground": "222.2 47.4% 11.2%",
    "--secondary": "217.2 32.6% 17.5%",
    "--secondary-foreground": "210 40% 98%",
    "--muted": "217.2 32.6% 17.5%",
    "--muted-foreground": "215 20.2% 65.1%",
    "--accent": "217.2 32.6% 17.5%",
    "--accent-foreground": "210 40% 98%",
    "--destructive": "0 62.8% 30.6%",
    "--destructive-foreground": "210 40% 98%",
    "--border": "217.2 32.6% 17.5%",
    "--input": "217.2 32.6% 17.5%",
    "--ring": "212.7 26.8% 83.9%",
    "--chart-1": "220 70% 50%",
    "--chart-2": "160 60% 45%",
    "--chart-3": "30 80% 55%",
    "--chart-4": "280 65% 60%",
    "--chart-5": "340 75% 55%",
    "--chart-6": "190 70% 55%",
    "--chart-7": "100 50% 45%",
    "--chart-8": "0 70% 62%",
    /* success/warning aren't shadcn tokens — dark values of Uniskin's defaults */
    "--ui-success": "oklch(0.72 0.15 163)",
    "--ui-success-fg": "oklch(0.15 0.03 163)",
    "--ui-warning": "oklch(0.82 0.15 85)",
    "--ui-warning-fg": "oklch(0.2 0.04 90)",
    "--ui-info": "oklch(0.74 0.12 232)",
    "--ui-info-fg": "oklch(0.16 0.03 232)",
    /* shadcn's dark destructive is deliberately deep (30% lightness) — too dark
       to read as soft text, so pin a lighter red pair for ui-danger ui-soft */
    "--ui-danger-soft": "color-mix(in oklab, hsl(0 72% 51%) 22%, hsl(var(--card)))",
    "--ui-danger-soft-fg": "hsl(0 90% 78%)",
    ...uiMap,
    /* shadcn dark destructive (30.6% lightness) is only ~1.8:1 against the page as a
       border or indicator: lift ui-danger to >= 3.4:1 on any surface (the light label stays >= 6:1) */
    "--ui-danger": "hsl(0 62.8% 48%)",
    "--ui-danger-text": "hsl(0 90% 72%)",
  },
  tokens: {
    /* shadcn/ui canonical variables (light theme, HSL channels) */
    "--background": "0 0% 100%",
    "--foreground": "222.2 84% 4.9%",
    "--card": "0 0% 100%",
    "--card-foreground": "222.2 84% 4.9%",
    "--primary": "222.2 47.4% 11.2%",
    "--primary-foreground": "210 40% 98%",
    "--secondary": "210 40% 96.1%",
    "--secondary-foreground": "222.2 47.4% 11.2%",
    "--muted": "210 40% 96.1%",
    "--muted-foreground": "215.4 16.3% 46.9%",
    "--accent": "210 40% 96.1%",
    "--accent-foreground": "222.2 47.4% 11.2%",
    "--destructive": "0 84.2% 60.2%",
    "--destructive-foreground": "210 40% 98%",
    "--border": "214.3 31.8% 91.4%",
    "--input": "214.3 31.8% 91.4%",
    "--ring": "222.2 84% 4.9%",
    /* shadcn's five chart hues, deepened where the canonical channel sits
       under 3:1 on the card surface, plus three more for an eight-slot
       categorical scale */
    "--chart-1": "12 76% 56%",
    "--chart-2": "173 58% 39%",
    "--chart-3": "197 37% 24%",
    "--chart-4": "43 74% 38%",
    "--chart-5": "27 87% 46%",
    "--chart-6": "262 70% 52%",
    "--chart-7": "340 70% 42%",
    "--chart-8": "90 45% 30%",
    "--radius": "0.5rem",

    /* shadcn ships no success/warning/info tokens — Uniskin's light-theme
       values stand in (the dark values are pinned in darkTokens) */
    "--ui-success": "oklch(0.5 0.14 163)",
    "--ui-success-fg": "oklch(0.98 0 0)",
    "--ui-warning": "oklch(0.78 0.15 85)",
    "--ui-warning-fg": "oklch(0.28 0.04 90)",
    "--ui-info": "oklch(0.52 0.11 232)",
    "--ui-info-fg": "oklch(0.98 0 0)",

    ...uiMap,
  },
  components: {
    /* shadcn prose/link-button convention: underline offset 4px, small radius,
       the same ring treatment as a button. */
    link: {
      base: {
        "--ui-link-underline-offset": "4px",
        "border-radius": "calc(var(--radius) - 4px)",
        "&:focus-visible": {
          outline: "none",
          "box-shadow": "0 0 0 1px hsl(var(--background)), 0 0 0 4px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
      intents: {
        /* shadcn secondary is a pale fill, not a readable text colour */
        secondary: { "--ui-c-text": "hsl(var(--secondary-foreground))" },
      },
      sizes: {
        sm: { "font-size": "0.875em" },
        lg: { "font-size": "1.125em" },
      },
      states: {
        disabled: { opacity: "0.55", cursor: "not-allowed", "pointer-events": "none" },
        active: { "font-weight": "650" },
      },
    },
    file: {
      base: {
        ...field,
        ...fieldHeights.base,
        "--ui-file-button-radius": "calc(var(--radius) - 4px)",
        "--ui-file-button-pad-x": "0.625rem",
        "--ui-file-button-pad-y": "0.25rem",
        "&::file-selector-button": {
          "font-weight": "500",
          "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        },
      },
      intents: {
        /* shadcn's light destructive fill is about 3.6:1 with white; the file
           selector uses the adapter's deeper danger-text red in both modes. */
        danger: { "--ui-file-button-bg": "hsl(0 72% 42%)" },
      },
      sizes: {
        sm: { ...fieldHeights.sizes.sm, padding: "0.25rem 0.625rem", "--ui-file-button-pad-x": "0.5rem" },
        lg: { ...fieldHeights.sizes.lg, padding: "0.25rem 0.875rem", "--ui-file-button-pad-x": "0.75rem" },
      },
      /* the style modifiers and remaining states are the defaults, already
         re-pointed at shadcn tokens */
      styles: { outline: {}, ghost: {}, soft: {} },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    input: {
      base: { ...field, ...fieldHeights.base },
      sizes: fieldHeights.sizes,
      styles: { outline: {}, ghost: {}, soft: {} },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    textarea: {
      base: { ...field, "min-height": "4rem" },
      sizes: {
        sm: { "font-size": "0.8125rem", "min-height": "3rem" },
        lg: { "font-size": "0.9375rem", "min-height": "5rem" },
      },
      styles: { outline: {}, ghost: {}, soft: {} },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    select: {
      base: { ...field, ...fieldHeights.base },
      sizes: fieldHeights.sizes,
      styles: { outline: {}, ghost: {}, soft: {} },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    checkbox: {
      base: {
        "--ui-check-size": "1rem",
        "border-radius": "4px",
        "border-color": "var(--ui-brand, hsl(var(--primary)))",
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "&:focus-visible": {
          outline: "none",
          "box-shadow": "0 0 0 3px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
      styles: { outline: {}, ghost: {}, soft: {} },
      sizes: {
        sm: { "--ui-check-size": "0.875rem" },
        lg: { "--ui-check-size": "1.125rem" },
      },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    radio: {
      base: {
        "--ui-radio-size": "1rem",
        "--ui-radio-dot-size": "0.5em",
        "--ui-radio-dot": "var(--ui-c-text)",
        "border-color": "var(--ui-brand, hsl(var(--primary)))",
        /* shadcn: ring stays transparent, a primary dot marks the choice */
        '&:checked, &[aria-checked="true"]': { "background-color": "transparent" },
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "&:focus-visible": {
          outline: "none",
          "box-shadow": "0 0 0 3px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
      styles: { outline: {}, ghost: {}, soft: {} },
      sizes: {
        sm: { "--ui-radio-size": "0.875rem" },
        lg: { "--ui-radio-size": "1.125rem" },
      },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    switch: {
      base: {
        "--ui-switch-size": "1.25rem",
        "--ui-switch-pad": "2px",
        /* shadcn Switch: primary when on. The off track is deliberately
           stronger than upstream's very light --input so it keeps 3:1. */
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "&::after": { "box-shadow": "0 1px 3px 0 rgb(0 0 0 / 0.25)" },
        "&:focus-visible": {
          outline: "none",
          "box-shadow": "0 0 0 3px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
      styles: { outline: {}, ghost: {}, soft: {} },
      sizes: {
        sm: { "--ui-switch-size": "1rem" },
        lg: { "--ui-switch-size": "1.5rem" },
      },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        /* the default active halo would otherwise out-rank the focus ring */
        active: {
          "&:focus-visible": { "box-shadow": "0 0 0 3px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)" },
        },
      },
    },
    field: { base: { "--ui-field-gap": "0.5rem" } },
    "field-label": { base: { "--ui-field-label": "hsl(var(--foreground))" } },
    "field-hint": { base: { "--ui-field-hint": "hsl(var(--muted-foreground))" } },
    /* shadcn error text uses the adapter's deeper destructive red (>= 4.5:1) */
    "field-error": { base: { "--ui-field-error": "var(--ui-danger-text, hsl(0 72% 42%))" } },
    card: {
      base: {
        "border-radius": "calc(var(--radius) + 4px)",
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
      styles: {
        outline: {},
        ghost: { "border-color": "transparent", "box-shadow": "none" },
        soft: { "background-color": "hsl(var(--muted))" },
      },
      sizes: { sm: {}, lg: {} },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    "card-header": { base: { padding: "1.5rem", "border-bottom": "0" } },
    "card-body": { base: { padding: "0 1.5rem 1.5rem" } },
    "card-footer": {
      base: {
        padding: "0 1.5rem 1.5rem",
        "border-top": "0",
        "background-color": "transparent",
      },
    },
    badge: {
      base: {
        "border-radius": "calc(var(--radius) - 2px)",
        padding: "0.125rem 0.5rem",
        "font-size": "0.75rem",
      },
      styles: {
        outline: {
          color: "hsl(var(--foreground))",
          "border-color": "hsl(var(--border))",
        },
        /* shadcn's secondary is near-white — keep ghost text readable */
        ghost: { color: "hsl(var(--foreground))" },
        soft: {},
      },
      sizes: { sm: {}, lg: {} },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    table: {
      base: {
        /* shadcn Table: h-10 th, p-2 td, muted-foreground header,
           hover:bg-muted/50, selected row = --muted */
        "--ui-table-head-fg": "hsl(var(--muted-foreground))",
        "--ui-table-head-bg": "transparent",
        "--ui-table-row-hover": "hsl(var(--muted) / 0.5)",
        "--ui-table-pad-x": "0.5rem",
        "--ui-table-border": "hsl(var(--border))",
        "& thead th": { "font-weight": "500" },
        "& tbody tr.ui-active, & tbody tr[aria-selected='true']": {
          "background-color": "hsl(var(--muted))",
          color: "var(--ui-surface-fg)",
        },
      },
      styles: { outline: {}, ghost: {}, soft: {} },
      sizes: { sm: {}, lg: {} },
      states: { loading: {} },
    },
    "table-wrap": { base: { border: "0", "border-radius": "0" } },
    "chart-legend": {},
    "chart-swatch": { base: { "--ui-chart-swatch-radius": "calc(var(--radius) - 4px)" } },
    "chart-tooltip": {
      base: {
        "border-radius": "calc(var(--radius) - 2px)",
        "box-shadow": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
      },
    },
    "table-sort": { base: { "font-weight": "600" } },
    "drag-handle": { base: { "border-radius": "calc(var(--radius) - 4px)" } },
    "drop-indicator": { base: {} },
    toast: {
      base: {
        /* shadcn Toast: bordered card, shadow-lg, destructive variant */
        "--ui-c": "hsl(var(--background))",
        "--ui-on-c": "hsl(var(--foreground))",
        "--ui-toast-edge": "hsl(var(--border))",
        "--ui-toast-shadow": "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
        "border-radius": "calc(var(--ui-radius) - 2px)",
        "font-size": "0.875rem",
      },
      styles: { outline: {}, soft: {} },
      sizes: {
        sm: { "--ui-toast-w": "18rem" },
        lg: { "--ui-toast-w": "26rem" },
      },
      states: { loading: {} },
    },
    /* shadcn DropdownMenuContent: min-w-[8rem] rounded-md border bg-background p-1
       shadow-md; DropdownMenuItem: rounded-sm px-2 py-1.5 text-sm, accent hover */
    menu: {
      base: {
        "--ui-menu-fs": "0.875rem",
        "--ui-menu-w": "8rem",
        "--ui-menu-shadow": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        "background-color": "hsl(var(--background))",
        color: "hsl(var(--foreground))",
        "border-color": "hsl(var(--border))",
        "border-radius": "calc(var(--ui-radius) - 2px)",
      },
      styles: {
        ghost: { "border-color": "transparent", "--ui-menu-shadow": "none" },
        soft: { "background-color": "hsl(var(--muted))" },
      },
      sizes: {
        sm: { "--ui-menu-fs": "0.8125rem", "--ui-menu-w": "7rem" },
        lg: { "--ui-menu-fs": "0.9375rem", "--ui-menu-w": "10rem" },
      },
    },
    "menu-item": {
      base: {
        "--ui-menu-item-py": "0.375rem",
        "--ui-menu-item-px": "0.5rem",
        "--ui-menu-item-hover-bg": "hsl(var(--accent))",
        "--ui-menu-item-hover-fg": "hsl(var(--accent-foreground))",
        "border-radius": "calc(var(--ui-radius) - 4px)",
      },
      sizes: {
        sm: { "--ui-menu-item-py": "0.25rem", "font-size": "0.8125rem" },
        lg: { "--ui-menu-item-py": "0.5rem", "font-size": "0.9375rem" },
      },
      states: {
        disabled: { "pointer-events": "none" },
        active: {},
      },
    },
    /* DropdownMenuLabel / DropdownMenuSeparator */
    "menu-label": { base: { "font-size": "0.75rem", "font-weight": "500", color: "hsl(var(--foreground) / 0.8)" } },
    "menu-separator": { base: { "background-color": "hsl(var(--border))" } },
    /* shadcn Item/ItemGroup rows: rounded row treatment, accent hover and
       compact density inside a bordered card-like group. */
    list: {
      base: {
        "--ui-list-bg": "hsl(var(--card))",
        "--ui-list-border": "hsl(var(--border))",
        "--ui-list-separator": "hsl(var(--border))",
        "--ui-list-radius": "calc(var(--radius) + 2px)",
        "--ui-list-item-py": "0.5rem",
        "--ui-list-item-px": "0.75rem",
        "--ui-list-item-fs": "0.875rem",
      },
      styles: {
        ghost: { "border-color": "transparent" },
        soft: { "--ui-list-bg": "hsl(var(--muted))" },
      },
      sizes: {
        sm: { "--ui-list-item-fs": "0.8125rem", "--ui-list-item-py": "0.375rem", "--ui-list-item-px": "0.625rem" },
        lg: { "--ui-list-item-fs": "1rem", "--ui-list-item-py": "0.75rem", "--ui-list-item-px": "1rem" },
      },
    },
    "list-item": {
      base: {
        "--ui-list-item-hover-bg": "color-mix(in oklab, hsl(var(--accent)) 90%, hsl(var(--accent-foreground)))",
        "--ui-list-item-hover-fg": "hsl(var(--accent-foreground))",
        "--ui-list-item-active-bg": "hsl(var(--accent))",
        "--ui-list-item-active-fg": "hsl(var(--accent-foreground))",
        "border-radius": "calc(var(--radius) - 4px)",
      },
      intents: {
        secondary: { "--ui-c-text": "hsl(var(--secondary-foreground))" },
      },
      states: {
        disabled: { opacity: "0.5" },
        active: { "font-weight": "500" },
      },
    },

    /* shadcn dashboard typography: muted small label, bold value, xs hint */
    stat: {
      base: {
        "--ui-stat-label-color": "hsl(var(--muted-foreground))",
        "--ui-stat-value-color": "hsl(var(--card-foreground))",
        "--ui-stat-value-size": "1.5rem",
        "--ui-stat-hint-color": "hsl(var(--muted-foreground))",
      },
      sizes: {
        sm: { "--ui-stat-value-size": "1.25rem" },
        lg: { "--ui-stat-value-size": "1.875rem" },
      },
    },
    "stat-label": { base: { "font-size": "0.875rem", "font-weight": "500" } },
    "stat-value": { base: { "font-weight": "700", "letter-spacing": "-0.025em" } },
    "stat-hint": { base: { "font-size": "0.75rem" } },
    /* shadcn Empty: centred text-balance layout, muted description */
    empty: {
      base: {
        "--ui-empty-pad": "3rem 1.5rem",
        "--ui-empty-gap": "0.75rem",
        "--ui-empty-max-w": "28rem",
        "--ui-empty-title-size": "1.125rem",
        "--ui-empty-description-color": "hsl(var(--muted-foreground))",
      },
      sizes: {
        sm: { "--ui-empty-pad": "1.5rem 1rem", "--ui-empty-title-size": "1rem" },
        lg: { "--ui-empty-pad": "4rem 1.5rem", "--ui-empty-title-size": "1.25rem" },
      },
    },
    "empty-title": { base: { "font-weight": "600" } },
    "empty-description": { base: { "font-size": "0.875rem" } },
    "empty-actions": { base: { gap: "0.75rem" } },

    /* shadcn onboarding/checkout steps: compact connected circles, muted upcoming labels */
    steps: {
      base: {
        "--ui-step-label-color": "hsl(var(--muted-foreground))",
        "--ui-step-line": "color-mix(in oklab, hsl(var(--foreground)) 50%, hsl(var(--background)))",
        "--ui-step-marker-border": "hsl(var(--border))",
      },
      intents: {
        /* Light destructive red is only about 3.6:1 with its white foreground;
           deepen filled step markers while retaining the destructive hue. */
        danger: {
          "--ui-step-current-bg": "color-mix(in oklab, var(--ui-c) 72%, black)",
          "--ui-step-completed-bg": "color-mix(in oklab, var(--ui-c) 72%, black)",
        },
      },
      sizes: {
        sm: { "--ui-step-marker-size": "1.5rem", "font-size": "0.875rem" },
        lg: { "--ui-step-marker-size": "2.5rem", "font-size": "1rem" },
      },
    },
    step: { base: { gap: "0.375rem" } },

    /* shadcn site header / NavigationMenu treatment: bordered bar, centred
       container, muted links, accent hover and a non-colour current mark. */
    navbar: {
      base: {
        "--ui-navbar-bg": "hsl(var(--background))",
        "--ui-navbar-border": "hsl(var(--border))",
        "--ui-navbar-max-w": "80rem",
        "--ui-navbar-link-hover-bg": "hsl(var(--accent))",
        "--ui-navbar-link-radius": "calc(var(--ui-radius) - 2px)",
      },
      styles: {
        ghost: { "--ui-navbar-bg": "transparent", "--ui-navbar-border": "transparent" },
        soft: { "--ui-navbar-bg": "hsl(var(--muted))" },
      },
      sizes: {
        sm: { "--ui-navbar-h": "2.75rem", "--ui-navbar-link-py": "0.25rem", "--ui-navbar-link-px": "0.625rem", "font-size": "0.8125rem" },
        lg: { "--ui-navbar-h": "4rem", "--ui-navbar-link-py": "0.625rem", "--ui-navbar-link-px": "0.875rem", "font-size": "0.9375rem" },
      },
    },
    "navbar-inner": { base: { "column-gap": "1rem" } },
    "navbar-brand": { base: { "font-weight": "600", "letter-spacing": "-0.025em" } },
    "navbar-nav": { base: { gap: "0.25rem" } },
    "navbar-link": {
      base: {
        /* muted-foreground is 4.34:1 on shadcn's muted soft fill; mixing it
           slightly toward foreground preserves the muted hierarchy at AA */
        color: "color-mix(in oklab, hsl(var(--muted-foreground)) 88%, hsl(var(--foreground)))",
        "font-size": "0.875rem",
        "&:hover": { color: "hsl(var(--foreground))" },
      },
      states: { disabled: { opacity: "0.5" }, active: { "font-weight": "600" } },
    },
    "navbar-actions": { base: { gap: "0.5rem" } },

    /* shadcn ScrollArea: a thin muted thumb on a transparent track, in the card radius */
    "scroll-area": {
      base: {
        "--ui-scroll-area-bg": "hsl(var(--background))",
        "--ui-scroll-area-thumb": "color-mix(in oklab, hsl(var(--muted-foreground)) 45%, transparent)",
        "--ui-scroll-area-edge": "hsl(var(--border))",
        "border-radius": "calc(var(--radius) - 2px)",
      },
    },
    /* shadcn AspectRatio: a bare muted box in the card radius */
    "aspect-ratio": {
      base: { "--ui-aspect-bg": "hsl(var(--muted))", "--ui-aspect-radius": "calc(var(--radius) - 2px)" },
    },
    /* shadcn Carousel: outline round controls and a foreground dot indicator */
    carousel: {
      base: {
        "--ui-carousel-control-size": "2rem",
        "--ui-carousel-dot-active": "hsl(var(--foreground))",
        "--ui-carousel-dot-color": "color-mix(in oklab, hsl(var(--foreground)) 25%, transparent)",
      },
    },
    "carousel-prev": {
      base: { "--ui-carousel-control-bg": "hsl(var(--background))", "border-color": "hsl(var(--input))" },
      states: { disabled: { opacity: "0.5" } },
    },
    "carousel-next": {
      base: { "--ui-carousel-control-bg": "hsl(var(--background))", "border-color": "hsl(var(--input))" },
      states: { disabled: { opacity: "0.5" } },
    },
    /* shadcn's track and slide are the default flex row; only the dots need spacing */
    "carousel-track": {},
    "carousel-slide": {},
    "carousel-dots": { base: { gap: "0.375rem" } },
    "carousel-dot": { base: { "--ui-carousel-dot-size": "0.375rem" }, states: { active: { color: "hsl(var(--foreground))" } } },
    /* shadcn Menubar: a bordered bar with shadow-xs; triggers take the accent fill when hovered or open */
    menubar: {
      base: {
        "--ui-menubar-bg": "hsl(var(--background))",
        "--ui-menubar-border": "hsl(var(--border))",
        "--ui-menubar-hover-bg": "hsl(var(--accent))",
        "--ui-menubar-open-bg": "hsl(var(--accent))",
        "border-radius": "calc(var(--ui-radius) - 2px)",
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
      styles: {
        ghost: { "--ui-menubar-bg": "transparent", "--ui-menubar-border": "transparent" },
        soft: { "--ui-menubar-bg": "hsl(var(--muted))" },
      },
      sizes: {
        sm: { "--ui-menubar-fs": "0.8125rem" },
        lg: { "--ui-menubar-fs": "0.9375rem" },
      },
    },
    "menubar-trigger": {
      base: { "border-radius": "calc(var(--ui-radius) - 4px)", "font-weight": "500" },
      states: { disabled: { opacity: "0.5" }, active: { "font-weight": "600" } },
    },

    /* shadcn Avatar fallback: muted fill; Skeleton: animate-pulse on accent */
    avatar: {
      base: {
        "--ui-c": "hsl(var(--muted))",
        "--ui-on-c": "hsl(var(--foreground))",
        "font-weight": "500",
      },
      styles: { outline: {}, soft: {} },
      sizes: {
        sm: { "--ui-avatar-size": "2rem" },
        lg: { "--ui-avatar-size": "3rem" },
      },
    },
    skeleton: {
      base: { "--ui-skeleton-bg": "hsl(var(--accent))", "--ui-skeleton-radius": "calc(var(--ui-radius) - 2px)" },
      sizes: skeletonSizes,
    },
    "skeleton-text": {
      base: { "--ui-skeleton-bg": "hsl(var(--accent))", "--ui-skeleton-radius": "calc(var(--ui-radius) - 4px)" },
      sizes: skeletonTextSizes,
    },
    "skeleton-circle": {
      base: { "--ui-skeleton-bg": "hsl(var(--accent))" },
      sizes: skeletonCircleSizes,
    },
    /* shadcn PopoverContent: w-72 p-4, rounded-md border bg-popover shadow-md */
    popover: {
      base: { "--ui-popover-w": "18rem", "--ui-popover-pad": "1rem", "--ui-popover-shadow": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)" },
      sizes: {
        sm: { "--ui-popover-w": "12rem", "--ui-popover-pad": "0.75rem" },
        lg: { "--ui-popover-w": "24rem", "--ui-popover-pad": "1.25rem" },
      },
    },
    /* shadcn Kbd: muted fill, small radius, foreground text kept at AA */
    /* shadcn HoverCardContent: w-64 p-4, rounded-md border bg-popover shadow-md */
    "hover-card": { base: { "vertical-align": "middle" } },
    "hover-card-content": {
      base: {
        "--ui-hover-card-w": "16rem",
        "--ui-hover-card-pad": "1rem",
        "--ui-hover-card-shadow": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        "border-radius": "var(--ui-radius)",
      },
      sizes: {
        sm: { "--ui-hover-card-w": "12rem", "--ui-hover-card-pad": "0.75rem" },
        lg: { "--ui-hover-card-w": "24rem", "--ui-hover-card-pad": "1.25rem" },
      },
      states: { active: { visibility: "visible", opacity: "1" } },
    },
    /* shadcn Toggle: transparent, muted hover, accent fill when on */
    toggle: {
      base: { "--ui-toggle-border": "transparent", "--ui-toggle-hover": "hsl(var(--muted))", height: "2.25rem", "font-size": "0.875rem" },
      sizes: {
        sm: { height: "2rem", padding: "0 0.625rem", "font-size": "0.8125rem" },
        lg: { height: "2.5rem", padding: "0 1.25rem" },
      },
      states: {
        disabled: { opacity: "0.5", cursor: "not-allowed", "pointer-events": "none" },
        active: {
          "font-weight": "600",
          "background-color": "hsl(var(--accent))",
          color: "hsl(var(--accent-foreground))",
          "border-color": "transparent",
          "box-shadow": "none",
        },
      },
    },
    "toggle-group": { base: { "--ui-toggle-group-radius": "var(--ui-radius)" } },
    /* shadcn Command: popover surface, rounded-lg, bordered search row, accent highlight */
    command: {
      base: {
        "--ui-command-border": "hsl(var(--border))",
        "--ui-command-hover": "hsl(var(--accent))",
        "--ui-command-shadow": "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
        "border-radius": "var(--ui-radius)",
        "background-color": "hsl(var(--popover))",
        color: "hsl(var(--popover-foreground))",
      },
      sizes: {
        sm: { "--ui-command-w": "22rem" },
        lg: { "--ui-command-w": "36rem" },
      },
    },
    "command-input": { base: { height: "2.75rem" } },
    "command-list": { base: { "--ui-command-max-h": "18rem" } },
    "command-group": { base: {  } },
    "command-heading": { base: { "font-size": "0.75rem", "font-weight": "500", color: "hsl(var(--foreground) / 0.8)" } },
    "command-item": {
      base: { "font-size": "0.875rem" },
      states: {
        disabled: { opacity: "0.5", cursor: "not-allowed", "pointer-events": "none" },
        active: { "background-color": "hsl(var(--accent))" },
      },
    },
    "command-shortcut": { base: { "font-size": "0.75rem", "letter-spacing": "0.1em", color: "hsl(var(--foreground) / 0.8)" } },
    "command-empty": { base: { "font-size": "0.875rem", color: "hsl(var(--foreground) / 0.8)" } },
    /* shadcn editor: the card surface with a muted toolbar and accent-filled pressed buttons */
    editor: {
      base: { "border-radius": "var(--radius)" },
      states: { disabled: { opacity: "0.5", cursor: "not-allowed", "pointer-events": "none" } },
    },
    "editor-toolbar": {
      base: { "background-color": "hsl(var(--muted) / 0.5)", "border-block-end-color": "hsl(var(--border))" },
    },
    "editor-button": {
      base: {
        "border-radius": "calc(var(--radius) - 2px)", "font-size": "0.875rem",
        "&:hover:not(.ui-active):not([aria-pressed=\"true\"])": { "background-color": "hsl(var(--accent))" },
      },
      sizes: {
        sm: { "inline-size": "1.75rem", "block-size": "1.75rem" },
        lg: { "inline-size": "2.25rem", "block-size": "2.25rem" },
      },
      states: {
        disabled: { opacity: "0.5", cursor: "not-allowed", "pointer-events": "none" },
        active: { "background-color": "hsl(var(--accent))", "color": "hsl(var(--accent-foreground))", "border-color": "transparent", "box-shadow": "none" },
      },
    },
    "editor-separator": {
      base: { "background-color": "hsl(var(--border))" },
    },
    "editor-content": {
      base: { "--ui-editor-pad-y": "0.75rem", "--ui-editor-pad-x": "1rem", "font-size": "0.875rem" },
    },
    prose: {
      base: { "font-family": "var(--ui-font-sans)" },
      sizes: {
        sm: { "font-size": "0.875rem" },
        lg: { "font-size": "1.125rem" },
      },
    },
    /* shadcn Badge for the tag, and the Input field for the combobox */
    tag: {
      base: {
        "--ui-tag-radius": "calc(var(--radius) - 2px)",
        "font-size": "0.75rem",
        "font-weight": "500",
        padding: "0.125rem 0.5rem",
      },
      styles: {
        outline: { color: "hsl(var(--foreground))", "border-color": "hsl(var(--border))" },
        soft: {},
      },
      sizes: {
        sm: { "font-size": "0.6875rem", padding: "0.0625rem 0.375rem" },
        lg: { "font-size": "0.8125rem", padding: "0.1875rem 0.625rem" },
      },
      states: {
        disabled: { "pointer-events": "none" },
        active: {},
      },
      /* shadcn's destructive red is too dark for near-white text at chip size; dark text clears 4.5:1 */
      intents: { danger: { "--ui-on-c": "#0a0a0a", ".dark &": { "--ui-on-c": "#fafafa" } } },
    },
    "tag-remove": { base: { "border-radius": "2px", opacity: "0.7" } },
    combobox: {
      base: {
        ...field,
        height: "auto",
        "min-height": "2.25rem",
        padding: "0.25rem 0.5rem",
        "&:focus-within": {
          "border-color": "var(--ui-field-c, var(--ui-brand, hsl(var(--ring))))",
          "box-shadow": "0 0 0 3px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
      styles: { outline: {}, ghost: {}, soft: {} },
      sizes: {
        sm: { "min-height": "2rem", "font-size": "0.8125rem" },
        lg: { "min-height": "2.5rem", "font-size": "0.9375rem" },
      },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    /* Input inside the combobox field; icon-button trigger and clear */
    "combobox-input": { base: { "font-size": "0.875rem" } },
    "combobox-trigger": {
      base: {
        "border-radius": "calc(var(--radius) - 4px)",
        color: "hsl(var(--muted-foreground))",
        "&:hover": { "background-color": "hsl(var(--accent))", color: "hsl(var(--accent-foreground))" },
      },
    },
    "combobox-clear": {
      base: {
        "border-radius": "calc(var(--radius) - 4px)",
        color: "hsl(var(--muted-foreground))",
        "&:hover": { "background-color": "hsl(var(--accent))", color: "hsl(var(--accent-foreground))" },
      },
    },
    "combobox-group": {},
    "combobox-list": {
      base: {
        "--ui-combobox-border": "hsl(var(--border))",
        "--ui-combobox-shadow": "0 4px 12px rgb(0 0 0 / 0.1)",
        "--ui-combobox-hover": "hsl(var(--accent))",
        "border-radius": "calc(var(--radius) - 2px)",
        "background-color": "hsl(var(--popover))",
        color: "hsl(var(--popover-foreground))",
        "font-size": "0.875rem",
      },
    },
    "combobox-option": {
      base: { "font-size": "0.875rem" },
      states: { disabled: { opacity: "0.5", cursor: "not-allowed", "pointer-events": "none" } },
    },
    "combobox-heading": { base: { "font-size": "0.75rem", color: "hsl(var(--muted-foreground))" } },
    "combobox-empty": { base: { "font-size": "0.875rem", color: "hsl(var(--muted-foreground))" } },
    kbd: {
      base: {
        "--ui-kbd-bg": "hsl(var(--muted))",
        "--ui-kbd-radius": "calc(var(--radius) - 4px)",
        color: "hsl(var(--foreground))",
      },
      sizes: {
        sm: { padding: "0.0625rem 0.25rem", "font-size": "0.75em" },
        lg: { padding: "0.1875rem 0.5rem", "font-size": "1em" },
      },
    },
    /* shadcn spinner (Loader2): 1rem icon, 2px ring */
    spinner: {
      base: { "--ui-spinner-size": "1rem", "--ui-spinner-width": "2px" },
      intents: {
        primary: spinnerIntent,
        secondary: spinnerIntent,
        success: spinnerIntent,
        warning: spinnerIntent,
        danger: spinnerIntent,
        info: spinnerIntent,
        dark: spinnerIntent,
      },
      sizes: {
        sm: { "--ui-spinner-size": "0.75rem", "--ui-spinner-width": "2px" },
        lg: { "--ui-spinner-size": "1.5rem", "--ui-spinner-width": "3px" },
      },
    },
    tooltip: {
      base: {
        /* shadcn TooltipContent: bg-primary text-primary-foreground
           rounded-md px-3 py-1.5 text-xs */
        "--ui-c": "var(--ui-brand, hsl(var(--primary)))",
        "--ui-on-c": "var(--ui-brand-fg, hsl(var(--primary-foreground)))",
        "--ui-tooltip-fs": "0.75rem",
        "--ui-tooltip-pad-y": "0.375rem",
        "--ui-tooltip-pad-x": "0.75rem",
        "border-radius": "calc(var(--ui-radius) - 2px)",
        "font-weight": "400",
      },
      styles: { outline: {}, soft: {} },
      sizes: {
        sm: { "--ui-tooltip-fs": "0.6875rem", "--ui-tooltip-pad-y": "0.25rem", "--ui-tooltip-pad-x": "0.5rem" },
        lg: { "--ui-tooltip-fs": "0.8125rem", "--ui-tooltip-pad-y": "0.5rem", "--ui-tooltip-pad-x": "1rem" },
      },
      states: { active: {} },
    },
    progress: {
      base: {
        /* shadcn Progress: bg-primary/20 track, bg-primary bar, h-2 */
        "--ui-c-text": "var(--ui-brand, hsl(var(--primary)))",
        "--ui-progress-track": "color-mix(in oklab, var(--ui-c-text) 20%, hsl(var(--background)))",
      },
      /* shadcn's secondary is a near-white surface grey with no progress
         variant upstream; its foreground colour keeps the bar visible */
      intents: { secondary: { "--ui-c-text": "hsl(var(--secondary-foreground))" } },
      styles: { outline: {}, ghost: {} },
      sizes: {
        sm: { "--ui-progress-h": "0.375rem" },
        lg: { "--ui-progress-h": "0.625rem" },
      },
    },
    accordion: {
      base: {
        /* shadcn Accordion: borderless list, border-b per item, py-4 trigger */
        "--ui-accordion-border": "hsl(var(--border))",
        "--ui-accordion-pad-x": "0",
        "--ui-accordion-pad-y": "1rem",
        "--ui-accordion-hover": "transparent",
        border: "0",
        "border-radius": "0",
        overflow: "visible",
        "& .ui-accordion-item + .ui-accordion-item": { "border-top": "0" },
        "& .ui-accordion-item": { "border-bottom": "1px solid hsl(var(--border))" },
        "& .ui-accordion-item:last-child": { "border-bottom": "0" },
      },
      /* boxed looks need horizontal padding back */
      styles: {
        outline: { "--ui-accordion-pad-x": "1rem" },
        soft: { "--ui-accordion-pad-x": "1rem", "--ui-accordion-soft-bg": "hsl(var(--muted))" },
        ghost: { "--ui-accordion-pad-x": "0.5rem" },
      },
      sizes: {
        sm: { "--ui-accordion-pad-y": "0.75rem", "font-size": "0.8125rem" },
        lg: { "--ui-accordion-pad-y": "1.25rem", "font-size": "0.9375rem" },
      },
    },
    "accordion-trigger": {
      base: {
        "font-size": "0.875rem",
        "&:hover": { "text-decoration": "underline" },
      },
    },
    "accordion-panel": { base: { "font-size": "0.875rem" } },
    /* shadcn Collapsible: bordered radius box, accent hover, the trigger
       keeps the body text size and the panel reads as muted text */
    collapsible: {
      base: {
        "--ui-collapsible-border": "hsl(var(--border))",
        "--ui-collapsible-hover": "hsl(var(--accent))",
        "--ui-collapsible-pad-x": "1rem",
        "--ui-collapsible-pad-y": "0.75rem",
        "border-radius": "var(--ui-radius)",
      },
      sizes: {
        sm: { "--ui-collapsible-pad-x": "0.75rem", "--ui-collapsible-pad-y": "0.5rem" },
        lg: { "--ui-collapsible-pad-x": "1.25rem", "--ui-collapsible-pad-y": "1rem" },
      },
    },
    "collapsible-trigger": { base: { "font-size": "0.875rem" } },
    "collapsible-panel": { base: { "font-size": "0.875rem", color: "hsl(var(--muted-foreground))" } },
    alert: {
      base: {
        "--ui-c": "hsl(var(--card))",
        "--ui-on-c": "hsl(var(--card-foreground))",
        "border-radius": "calc(var(--radius) + 2px)",
        "border-color": "hsl(var(--border))",
        "font-size": "0.875rem",
      },
      intents: {
        primary: alertIntent,
        secondary: alertIntent,
        success: alertIntent,
        warning: alertIntent,
        danger: alertIntent,
        info: alertIntent,
        dark: alertIntent,
      },
      styles: { outline: {}, ghost: { color: "hsl(var(--foreground))" }, soft: {} },
      sizes: { sm: {}, lg: {} },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    "modal-box": {
      base: {
        "border-radius": "calc(var(--radius) + 2px)",
        border: "1px solid hsl(var(--border))",
        "border-top-width": "1px",
        "box-shadow": "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
      },
      sizes: {
        sm: { "--ui-modal-w": "24rem" },
        lg: { "--ui-modal-w": "42rem" },
      },
    },
    tabs: {
      base: {
        display: "inline-flex",
        gap: "0",
        padding: "3px",
        "border-bottom": "0",
        "border-radius": "calc(var(--radius) + 2px)",
        "background-color": "hsl(var(--muted))",
        "--ui-tab-active-bg": "hsl(var(--background))",
        "--ui-tab-active-fg": "hsl(var(--foreground))",
        "--ui-tab-active-line": "transparent",
        "--ui-tab-active-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "--ui-tab-radius": "calc(var(--radius) - 2px)",
      },
      /* underlined/pill variants fall back to the default tab list chrome */
      styles: { outline: {}, ghost: {}, soft: {} },
      sizes: {
        sm: { padding: "2px" },
        lg: { padding: "4px" },
      },
    },
    tab: {
      base: {
        margin: "0",
        padding: "0.25rem 0.75rem",
        "font-size": "0.875rem",
        color: "hsl(var(--muted-foreground))",
        "&:hover": { color: "hsl(var(--foreground))" },
      },
      sizes: {
        sm: { padding: "0.125rem 0.5rem", "font-size": "0.8125rem" },
        lg: { padding: "0.375rem 1rem", "font-size": "0.9375rem" },
      },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        active: {},
      },
    },
    button: {
      base: {
        /* shadcn button: h-9 px-4, font-medium, shadow-xs */
        height: "2.25rem",
        padding: "0 1rem",
        "font-size": "0.875rem",
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "&:focus-visible": {
          outline: "none",
          "box-shadow":
            "0 0 0 1px hsl(var(--background)), 0 0 0 4px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
      intents: {
        /* shadcn hover = bg-<intent>/90 (opacity, not a darker shade) */
        primary: {
          "--ui-c-hover": "var(--ui-primary-hover, color-mix(in srgb, var(--ui-primary) 90%, transparent))",
        },
        danger: {
          "--ui-c-hover": "var(--ui-danger-hover, color-mix(in srgb, var(--ui-danger) 90%, transparent))",
        },
      },
      styles: {
        /* shadcn outline: neutral border + accent hover — intent colors
           intentionally don't tint it (faithful to shadcn) */
        outline: {
          "background-color": "hsl(var(--background))",
          "border-color": "hsl(var(--border))",
          color: "hsl(var(--foreground))",
          "&:hover": {
            "background-color": "hsl(var(--accent))",
            "border-color": "hsl(var(--border))",
            color: "hsl(var(--accent-foreground))",
          },
        },
        ghost: {
          color: "hsl(var(--foreground))",
          "&:hover": {
            "background-color": "hsl(var(--accent))",
            color: "hsl(var(--accent-foreground))",
          },
        },
        /* shadcn's secondary variant is the soft look, shadow-xs included —
           re-apply the focus ring so the shadow doesn't out-rank it */
        soft: {
          "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
          "&:focus-visible": {
            "box-shadow":
              "0 0 0 1px hsl(var(--background)), 0 0 0 4px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
          },
        },
      },
      states: {
        disabled: { "pointer-events": "none" },
        loading: { "pointer-events": "none" },
        /* the default pressed look is an inset shadow, which would replace the
           ring while the button is focused — keep both */
        active: {
          "&:focus-visible": {
            "box-shadow":
              "inset 0 2px 4px rgb(0 0 0 / 0.2), 0 0 0 1px hsl(var(--background)), 0 0 0 4px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
          },
        },
      },
      sizes: {
        sm: { height: "2rem", padding: "0 0.75rem", "font-size": "0.75rem" },
        lg: { height: "2.5rem", padding: "0 2rem" },
      },
    },

    "button-group": {
      base: {
        "--ui-button-group-radius": "var(--radius)",
        "--ui-button-group-separator": "color-mix(in oklab, currentColor 32%, transparent)",
        "--ui-button-group-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "& > .ui-button": { "box-shadow": "none" },
        "& > .ui-button:focus-visible": {
          "box-shadow": "0 0 0 1px hsl(var(--background)), 0 0 0 4px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
        "& > .ui-button.ui-active, & > .ui-button[aria-pressed='true'], & > .ui-button[aria-selected='true']": {
          "box-shadow": "inset 0 2px 4px rgb(0 0 0 / 0.2)",
        },
        "& > .ui-button.ui-active:focus-visible, & > .ui-button[aria-pressed='true']:focus-visible, & > .ui-button[aria-selected='true']:focus-visible": {
          "box-shadow":
            "inset 0 2px 4px rgb(0 0 0 / 0.2), 0 0 0 1px hsl(var(--background)), 0 0 0 4px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
    },

    /* shadcn InputGroup: muted static addons, control-sized action buttons,
       and no per-button shadow inside the joined control. */
    "input-group": {
      base: {
        "--ui-input-group-radius": "calc(var(--radius) - 2px)",
        "& > .ui-button": { "box-shadow": "none" },
        "& > .ui-button:focus-visible": {
          "box-shadow": "0 0 0 1px hsl(var(--background)), 0 0 0 4px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
        "& > .ui-button.ui-active:focus-visible, & > .ui-button[aria-pressed='true']:focus-visible, & > .ui-button[aria-selected='true']:focus-visible": {
          "box-shadow":
            "inset 0 2px 4px rgb(0 0 0 / 0.2), 0 0 0 1px hsl(var(--background)), 0 0 0 4px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
      sizes: {
        sm: {
          "--ui-input-group-fs": "0.8125rem",
          "--ui-input-addon-px": "0.625rem",
          "& > :is(.ui-input, .ui-select)": {
            height: "2rem",
            padding: "0.25rem 0.75rem",
            "font-size": "0.8125rem",
          },
          "& > .ui-select": { "padding-right": "2rem", "padding-inline-end": "2rem" },
          "& > .ui-button": { height: "2rem", padding: "0 0.75rem", "font-size": "0.75rem" },
        },
        lg: {
          "--ui-input-group-fs": "0.9375rem",
          "--ui-input-addon-px": "0.875rem",
          "& > :is(.ui-input, .ui-select)": {
            height: "2.5rem",
            padding: "0.25rem 0.75rem",
            "font-size": "0.9375rem",
          },
          "& > .ui-select": { "padding-right": "2.5rem", "padding-inline-end": "2.5rem" },
          "& > .ui-button": { height: "2.5rem", padding: "0 2rem" },
        },
      },
    },

    "input-addon": {
      base: {
        "--ui-input-addon-bg": "hsl(var(--muted))",
        "--ui-input-addon-fg": "hsl(var(--foreground))",
        "--ui-input-addon-border": "hsl(var(--input))",
      },
    },
    /* shadcn: react-day-picker treatment, a card grid with a primary selected
       day, an accent range band and muted outside days. */
    calendar: {
      base: {
        "--ui-calendar-radius": "calc(var(--radius) - 2px)",
        "--ui-calendar-range-bg": "hsl(var(--accent))",
        "--ui-calendar-range-fg": "hsl(var(--accent-foreground))",
        "--ui-calendar-outside-fg": "hsl(var(--muted-foreground))",
        "border-radius": "var(--radius)",
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
      sizes: {
        sm: { "--ui-calendar-cell": "1.75rem" },
        lg: { "--ui-calendar-cell": "2.5rem" },
      },
    },
    /* shadcn has no rating; its foreground tone keeps stars on-palette */
    rating: {
      base: {
        "--ui-rating-fill": "hsl(var(--foreground))",
        "--ui-rating-empty": "hsl(var(--border))",
      },
      sizes: {
        sm: { "--ui-rating-size": "1rem" },
        lg: { "--ui-rating-size": "1.5rem" },
      },
      states: { disabled: { opacity: "0.5" } },
    },
    /* shadcn tree: accent hover and selected rows with rounded corners */
    tree: {
      base: { "--ui-tree-line": "hsl(var(--border))" },
      sizes: {
        sm: { "--ui-tree-item-py": "0.25rem" },
        lg: { "--ui-tree-item-py": "0.5rem" },
      },
    },
    "tree-item": {
      base: {
        "--ui-tree-hover-bg": "hsl(var(--accent))",
        "border-radius": "calc(var(--radius) - 2px)",
      },
      states: {
        disabled: { "pointer-events": "none" },
        active: { "background-color": "hsl(var(--accent))", color: "hsl(var(--accent-foreground))" },
      },
    },
    /* shadcn timeline: muted text, a border-coloured connector and a
       background-ringed marker */
    timeline: {
      base: {
        "--ui-timeline-line": "hsl(var(--border))",
        "--ui-timeline-muted": "hsl(var(--muted-foreground))",
      },
      sizes: {
        sm: { "--ui-timeline-marker-size": "0.5rem" },
        lg: { "--ui-timeline-marker-size": "1rem" },
      },
    },
    "timeline-marker": {
      base: { "box-shadow": "0 0 0 4px hsl(var(--background))" },
    },
    /* shadcn dropzone: dashed boundary darker than --input for 3:1, accent drag
       state and a muted soft fill */
    dropzone: {
      base: {
        "--ui-dropzone-radius": "var(--radius)",
        "--ui-dropzone-border": "color-mix(in oklab, hsl(var(--foreground)) 45%, hsl(var(--background)))",
        "--ui-dropzone-drag-bg": "hsl(var(--accent))",
        "--ui-dropzone-drag-border": "hsl(var(--primary))",
      },
      styles: {
        soft: { "--ui-dropzone-bg": "hsl(var(--muted) / 0.6)" },
        ghost: { "border-width": "1px" },
      },
      sizes: {
        sm: { "--ui-dropzone-pad": "1rem", "--ui-dropzone-min-h": "6rem" },
        lg: { "--ui-dropzone-pad": "2.5rem", "--ui-dropzone-min-h": "13rem" },
      },
      states: {
        disabled: { opacity: "0.5" },
        active: { "background-color": "hsl(var(--accent))", "border-color": "hsl(var(--primary))" },
      },
    },
    "dropzone-title": { base: { "font-weight": "500" } },
    "dropzone-hint": { base: { "font-size": "0.75rem" } },
    /* shadcn: primary selected row and the rounded select */
    "time-picker": {
      base: { "--ui-time-picker-radius": "calc(var(--radius) - 2px)", "border-radius": "calc(var(--radius) - 2px)" },
      sizes: {
        sm: { "font-size": "0.875rem" },
        lg: { "font-size": "1rem" },
      },
    },
    "time-picker-column": {
      base: { "font-variant-numeric": "tabular-nums" },
    },
    "time-picker-option": {
      states: {
        active: { "background-color": "hsl(var(--primary))", color: "hsl(var(--primary-foreground))", "font-weight": "600" },
        disabled: { opacity: "0.4", "text-decoration": "line-through" },
      },
    },
    /* the header select and footer take the calendar's radius and rule */
    "calendar-select": {
      base: { "border-radius": "calc(var(--radius) - 2px)", "box-shadow": "none" },
    },
    "calendar-footer": {
      base: { "margin-block-start": "0.75rem", "padding-block-start": "0.75rem" },
    },
    "calendar-header": {
      base: {
        gap: "0.25rem",
      },
    },
    "calendar-title": {
      base: {
        "font-size": "0.875rem",
      },
    },
    "calendar-nav": {
      base: {
        "border-radius": "calc(var(--radius) - 2px)",
      },
    },
    "calendar-grid": {
      base: {
        "& th": {
          "font-weight": "400",
        },
      },
    },
    "calendar-day": {
      base: {
        "border-radius": "calc(var(--radius) - 2px)",
      },
    },
    "rating-star": {
      base: {
        padding: "0 0.125em",
      },
    },
    "tree-group": {
      base: {
        "margin-block": "0.125rem",
      },
    },
    "timeline-item": {
      base: {
        "column-gap": "var(--ui-timeline-gap)",
      },
    },
    "timeline-content": {
      base: {
        gap: "0.125rem",
      },
    },
    "timeline-time": {
      base: {
        "font-size": "0.75em",
      },
    },
    "timeline-title": {
      base: {
        "font-weight": "500",
      },
    },
    "timeline-body": {
      base: {
        "font-size": "0.875em",
      },
    },
    "dropzone-icon": {
      base: {
        color: "hsl(var(--muted-foreground))",
      },
    },
    "dropzone-input": {
      base: {
        "border-radius": "var(--radius)",
      },
    },
    "dropzone-file": {
      base: {
        "border-color": "hsl(var(--input))",
        "border-radius": "calc(var(--radius) - 2px)",
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
    },
    resizable: {
      base: { gap: "0.25rem", "--ui-resizable-radius": "var(--radius)" },
      styles: {
        outline: {
          "& > .ui-resizable-panel": { "border-color": "hsl(var(--border))" },
        },
      },
      sizes: {
        sm: { "--ui-resizable-hit": "1.5rem" },
        lg: { "--ui-resizable-hit": "2rem" },
      },
    },
    "resizable-panel": {
      base: {
        "background-color": "var(--ui-resizable-panel-bg, hsl(var(--card)))",
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
    },
    "resizable-handle": {
      base: {
        "--ui-resizable-line-color": "color-mix(in oklab, hsl(var(--foreground)) 70%, hsl(var(--card)))",
        "--ui-resizable-grip": "hsl(var(--muted-foreground))",
        "--ui-resizable-active-color": "hsl(var(--ring))",
        "--ui-resizable-drag-bg": "hsl(var(--accent))",
      },
    },
    /* shadcn primitives that read right on the default structure once the
       tokens are mapped; the look lives on the sibling parts */
    "accordion-item": {},
    "tooltip-anchor": {},
    "toast-region": { base: { "--ui-toast-gap": "0.5rem" } },
    dropdown: {},
    /* shadcn Separator: bg-border */
    separator: { base: { "background-color": "hsl(var(--border))" } },
    /* shadcn Breadcrumb: muted-foreground text-sm list */
    breadcrumb: {
      base: {
        "--ui-breadcrumb-fs": "0.875rem",
        color: "hsl(var(--muted-foreground))",
      },
      sizes: {
        sm: { "--ui-breadcrumb-fs": "0.8125rem" },
        lg: { "--ui-breadcrumb-fs": "0.9375rem" },
      },
    },
    /* shadcn Pagination: outline ghost icon buttons */
    pagination: {
      base: { gap: "0.25rem" },
      sizes: {
        sm: { "--ui-pagination-size": "1.75rem", "--ui-pagination-fs": "0.8125rem" },
        lg: { "--ui-pagination-size": "2.75rem", "--ui-pagination-fs": "0.9375rem" },
      },
    },
    "pagination-item": {
      base: {
        "border-radius": "calc(var(--radius) - 2px)",
        "border-color": "hsl(var(--input))",
        "font-size": "0.875rem",
        "&:hover": { "background-color": "hsl(var(--accent))", color: "hsl(var(--accent-foreground))" },
      },
      states: {
        disabled: { "pointer-events": "none" },
        active: {},
      },
    },
    /* shadcn Slider: h-1.5 primary/20 track, background thumb with a
       primary/50 ring */
    slider: {
      base: {
        "--ui-slider-track": "0.375rem",
        "--ui-slider-thumb": "1rem",
        "--ui-slider-color": "var(--ui-brand, hsl(var(--primary)))",
        "--ui-slider-track-bg": "color-mix(in oklab, var(--ui-brand, hsl(var(--primary))) 20%, transparent)",
        "&::-webkit-slider-thumb": {
          "background-color": "hsl(var(--background))",
          border: "1px solid color-mix(in oklab, var(--ui-brand, hsl(var(--primary))) 50%, transparent)",
          "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        },
        "&::-moz-range-thumb": {
          "background-color": "hsl(var(--background))",
          border: "1px solid color-mix(in oklab, var(--ui-brand, hsl(var(--primary))) 50%, transparent)",
          "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        },
      },
      sizes: {
        sm: { "--ui-slider-track": "0.25rem", "--ui-slider-thumb": "0.875rem" },
        lg: { "--ui-slider-track": "0.5rem", "--ui-slider-thumb": "1.25rem" },
      },
      states: { disabled: { "pointer-events": "none" } },
    },
    /* shadcn Dialog overlay: bg-black/80; the box, placements and states
       stay on the shared structure */
    modal: {
      base: { "--ui-overlay": "rgb(0 0 0 / 0.8)" },
      styles: { ghost: {}, soft: {} },
      sizes: { sm: {}, lg: {} },
      states: { active: {} },
    },
    "input-otp": {
      base: { "font-size": "0.875rem" },
      sizes: {
        sm: { "--ui-otp-slot": "2rem", "font-size": "0.8125rem" },
        lg: { "--ui-otp-slot": "3rem", "font-size": "1rem" },
      },
      states: { disabled: { "pointer-events": "none" } },
    },
    "input-otp-slot": {
      base: {
        "border-radius": "calc(var(--radius) - 2px)",
        "border-color": "hsl(var(--input))",
        "background-color": "hsl(var(--background))",
        "box-shadow": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "&:focus-visible": {
          outline: "0",
          "border-color": "var(--ui-field-c, var(--ui-brand, hsl(var(--ring))))",
          "box-shadow": "0 0 0 3px color-mix(in srgb, var(--ui-brand, hsl(var(--ring))) 50%, transparent)",
        },
      },
    },
    "input-otp-separator": { base: { color: "hsl(var(--muted-foreground))" } },
    sidebar: {
      base: {
        "--ui-sidebar-bg": "hsl(var(--sidebar-background, var(--background)))",
        "--ui-sidebar-border": "hsl(var(--sidebar-border, var(--border)))",
        "--ui-sidebar-w": "16rem",
        color: "hsl(var(--sidebar-foreground, var(--foreground)))",
      },
      styles: {
        ghost: { "--ui-sidebar-bg": "transparent", "--ui-sidebar-border": "transparent" },
        soft: { "--ui-sidebar-bg": "hsl(var(--muted))" },
      },
      sizes: {
        sm: { "--ui-sidebar-w": "13.5rem", "--ui-sidebar-pad": "0.5rem", "font-size": "0.8125rem" },
        lg: { "--ui-sidebar-w": "19rem", "--ui-sidebar-pad": "1rem", "font-size": "0.9375rem" },
      },
    },
    "sidebar-inset": { base: { "background-color": "hsl(var(--background))", color: "hsl(var(--foreground))" } },
    "sidebar-header": { base: {} },
    "sidebar-footer": { base: { "border-block-start-color": "hsl(var(--sidebar-border, var(--border)))" } },
    "sidebar-group": { base: {} },
    /* shadcn SidebarGroupLabel reads muted-foreground/foreground mixed toward
       the text colour so it keeps 4.5:1 on the sidebar surface */
    "sidebar-label": { base: { color: "color-mix(in oklab, hsl(var(--muted-foreground)) 88%, hsl(var(--foreground)))" } },
    /* Headless consumers (Radix parts, portaled content): the surface and
       navigation parts carry the same skin vars as their anchored siblings;
       the library owns position, visibility and behaviour. */
    "tooltip-surface": {
      base: {
        "--ui-c": "var(--ui-brand, hsl(var(--primary)))",
        "--ui-on-c": "var(--ui-brand-fg, hsl(var(--primary-foreground)))",
        "--ui-tooltip-fs": "0.75rem",
        "--ui-tooltip-pad-y": "0.375rem",
        "--ui-tooltip-pad-x": "0.75rem",
        "border-radius": "calc(var(--ui-radius) - 2px)",
        "font-weight": "400",
      },
      styles: { outline: {}, soft: {} },
      sizes: {
        sm: { "--ui-tooltip-fs": "0.6875rem", "--ui-tooltip-pad-y": "0.25rem", "--ui-tooltip-pad-x": "0.5rem" },
        lg: { "--ui-tooltip-fs": "0.8125rem", "--ui-tooltip-pad-y": "0.5rem", "--ui-tooltip-pad-x": "1rem" },
      },
    },
    "popover-surface": {
      base: { "--ui-popover-w": "18rem", "--ui-popover-pad": "1rem", "--ui-popover-shadow": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)" },
      sizes: {
        sm: { "--ui-popover-w": "12rem", "--ui-popover-pad": "0.75rem" },
        lg: { "--ui-popover-w": "24rem", "--ui-popover-pad": "1.25rem" },
      },
    },
    progressbar: {
      base: {
        "--ui-c-text": "var(--ui-brand, hsl(var(--primary)))",
        "--ui-progress-track": "color-mix(in oklab, var(--ui-c-text) 20%, hsl(var(--background)))",
      },
      intents: { secondary: { "--ui-c-text": "hsl(var(--secondary-foreground))" } },
      styles: { outline: {}, ghost: {} },
      sizes: {
        sm: { "--ui-progress-h": "0.375rem" },
        lg: { "--ui-progress-h": "0.625rem" },
      },
    },
    "progressbar-indicator": {},
    /* shadcn NavigationMenu: accent hover, popover-surface flyout */
    "navigation-menu": { sizes: { sm: {}, lg: {} } },
    "navigation-list": {},
    "navigation-item": {},
    "navigation-trigger": {
      base: { "--ui-navigation-hover": "hsl(var(--accent))", "border-radius": "calc(var(--ui-radius) - 2px)" },
      states: { disabled: {}, active: { "--ui-navigation-active-bg": "color-mix(in srgb, hsl(var(--accent)) 50%, transparent)" } },
    },
    "navigation-link": {
      base: { "--ui-navigation-hover": "hsl(var(--accent))", "border-radius": "calc(var(--ui-radius) - 2px)" },
      states: { disabled: {}, active: {} },
    },
    "navigation-content": {
      base: {
        "background-color": "hsl(var(--popover))",
        color: "hsl(var(--popover-foreground))",
        "border-color": "hsl(var(--border))",
        "border-radius": "calc(var(--ui-radius) - 2px)",
      },
    },
    "navigation-viewport": {},
    "navigation-indicator": { base: { "background-color": "hsl(var(--popover))", "border-color": "hsl(var(--border))" } },
  },
});
