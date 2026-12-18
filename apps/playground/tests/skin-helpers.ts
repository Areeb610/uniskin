import { compileAdapter } from "./compile.js";

export const ADAPTERS = ["default", "shadcn", "daisyui", "bootstrap", "flowbite", "radix"] as const;

export const INTENTS = ["primary", "secondary", "success", "warning", "danger", "info", "dark"] as const;
export const STYLES = ["outline", "ghost", "soft"] as const;
export const SIZES = ["sm", "lg"] as const;
/** Native equivalents emitted alongside each `.ui-<state>` class. */
export const STATES = {
  disabled: [":disabled", '[aria-disabled="true"]'],
  loading: ['[aria-busy="true"]'],
  active: ['[aria-selected="true"]', '[aria-pressed="true"]'],
} as const;
export type State = keyof typeof STATES;

export interface Slots {
  intents?: boolean;
  styles?: readonly string[];
  sizes?: boolean;
  states?: readonly State[];
}

export const FULL: Slots = {
  intents: true,
  styles: STYLES,
  sizes: true,
  states: ["disabled", "loading", "active"],
};

/**
 * The selector matrix every adapter emits — the default theme's slots.
 * Adapters only change what the rules look like, never which exist.
 */
export const COMPONENTS: Record<string, Slots> = {
  button: FULL,
  "button-group": {},
  link: { intents: true, sizes: true, states: ["disabled", "active"] },
  file: FULL,
  input: FULL,
  textarea: FULL,
  select: FULL,
  "input-group": { sizes: true },
  "input-addon": {},
  checkbox: FULL,
  radio: FULL,
  switch: FULL,
  field: {},
  "field-label": {},
  "field-hint": {},
  "field-error": {},
  card: FULL,
  "card-header": {},
  "card-body": {},
  "card-footer": {},
  badge: FULL,
  alert: FULL,
  modal: { styles: ["ghost", "soft"], sizes: true, states: ["active"] },
  "modal-box": { intents: true, sizes: true },
  tabs: { intents: true, styles: STYLES, sizes: true },
  tab: { intents: true, sizes: true, states: ["disabled", "loading", "active"] },
  /* tr-level selected/disabled live in nested base selectors (decision
     003 §4), so the emitted states slot only covers table-level loading */
  table: { intents: true, styles: STYLES, sizes: true, states: ["loading"] },
  "table-wrap": {},
  /* parts take no modifiers; native <details> has no disabled/loading state */
  accordion: { intents: true, styles: STYLES, sizes: true },
  "accordion-item": {},
  "accordion-trigger": {},
  "accordion-panel": {},
  /* one show/hide region: the root carries intents (open trigger tint) and sizes */
  collapsible: { intents: true, sizes: true },
  "collapsible-trigger": {},
  "collapsible-panel": {},
  /* the wrapper is the anchor; the content takes sizes and a forced-open state */
  "hover-card": {},
  "hover-card-content": { sizes: true, states: ["active"] },
  /* a pressed toggle: aria-pressed, or ui-active from script */
  toggle: { intents: true, sizes: true, states: ["disabled", "active"] },
  "toggle-group": {},
  /* a palette surface: the consumer supplies filtering and keys; items take intents and states */
  command: { sizes: true },
  "command-input": {},
  "command-list": {},
  "command-group": {},
  "command-heading": {},
  "command-item": { intents: true, states: ["disabled", "active"] },
  "command-shortcut": {},
  "command-empty": {},
  /* native <progress>: no states (indeterminate is the :indeterminate pseudo-class) */
  progress: { intents: true, styles: ["outline", "ghost"], sizes: true },
  tooltip: { intents: true, styles: ["outline", "soft"], sizes: true, states: ["active"] },
  "tooltip-anchor": {},
  toast: { intents: true, styles: ["outline", "soft"], sizes: true, states: ["loading"] },
  "toast-region": {},
  dropdown: {},
  menu: { styles: ["ghost", "soft"], sizes: true },
  "menu-item": { intents: true, sizes: true, states: ["disabled", "active"] },
  "menu-label": {},
  "menu-separator": {},
  list: { styles: ["ghost", "soft"], sizes: true },
  "list-item": { intents: true, states: ["disabled", "active"] },
  stat: { sizes: true },
  "stat-label": {},
  "stat-value": {},
  "stat-hint": {},
  navbar: { intents: true, styles: ["ghost", "soft"], sizes: true },
  "navbar-inner": {},
  "navbar-brand": {},
  "navbar-nav": {},
  "navbar-link": { states: ["disabled", "active"] },
  "navbar-actions": {},
  "scroll-area": {},
  "aspect-ratio": {},
  carousel: {},
  "carousel-track": {},
  "carousel-slide": {},
  "carousel-prev": { states: ["disabled"] },
  "carousel-next": { states: ["disabled"] },
  "carousel-dots": {},
  "carousel-dot": { states: ["active"] },
  menubar: { intents: true, styles: ["ghost", "soft"], sizes: true },
  "menubar-trigger": { states: ["disabled", "active"] },
  avatar: { intents: true, styles: ["outline", "soft"], sizes: true },
  skeleton: { sizes: true },
  "skeleton-text": { sizes: true },
  "skeleton-circle": { sizes: true },
  spinner: { intents: true, sizes: true },
  popover: { sizes: true },
  kbd: { sizes: true },
  separator: {},
  breadcrumb: { sizes: true },
  pagination: { intents: true, sizes: true },
  "pagination-item": { states: ["disabled", "active"] },
  slider: { intents: true, sizes: true, states: ["disabled"] },
  calendar: { intents: true, sizes: true },
  "calendar-header": {},
  "calendar-title": {},
  "calendar-nav": {},
  "calendar-grid": {},
  "calendar-day": {},
  rating: { intents: true, sizes: true, states: ["disabled"] },
  "rating-star": {},
  tree: { sizes: true },
  "tree-group": {},
  "tree-item": { intents: true, states: ["disabled", "active"] },
  timeline: { sizes: true },
  "timeline-item": {},
  "timeline-marker": { intents: true },
  "timeline-content": {},
  "timeline-time": {},
  "timeline-title": {},
  "timeline-body": {},
  dropzone: { intents: true, styles: ["ghost", "soft"], sizes: true, states: ["disabled", "active"] },
  "dropzone-icon": {},
  "dropzone-title": {},
  "dropzone-hint": {},
  "dropzone-input": {},
  "dropzone-file": {},
  resizable: { styles: ["outline"], sizes: true },
  "resizable-panel": {},
  "resizable-handle": {},
  /* a frame takes intents for its focus ring; the button takes a pressed state */
  editor: { intents: true, states: ["disabled"] },
  "editor-toolbar": {},
  "editor-button": { intents: true, sizes: true, states: ["disabled", "active"] },
  "editor-separator": {},
  "editor-content": {},
  prose: { intents: true, sizes: true },
  "time-picker": { sizes: true },
  "time-picker-column": {},
  "time-picker-option": { states: ["disabled", "active"] },
  "calendar-select": {},
  "calendar-footer": {},  tag: { intents: true, styles: ["outline", "soft"], sizes: true, states: ["disabled", "active"] },
  "tag-remove": {},
  combobox: FULL,
  "combobox-input": {},
  "combobox-trigger": {},
  "combobox-clear": {},
  "combobox-list": {},
  "combobox-option": { intents: true, states: ["disabled"] },
  "combobox-group": {},
  "combobox-heading": {},
  "combobox-empty": {},
  /* joined single-character cells; the root carries intents, sizes and a
     disabled state — the cells take no modifiers */
  "input-otp": { intents: true, sizes: true, states: ["disabled"] },
  "input-otp-slot": {},
  "input-otp-separator": {},
  sidebar: { intents: true, styles: ["ghost", "soft"], sizes: true },
  "sidebar-inset": {},
  "sidebar-header": {},
  "sidebar-footer": {},
  "sidebar-group": {},
  "sidebar-label": {},
  /* headless progress: Root carries intents/styles/sizes, Indicator is a plain part */
  progressbar: { intents: true, styles: ["outline", "ghost"], sizes: true },
  "progressbar-indicator": {},
  /* skin-only surfaces for portaled headless content (no anchor machinery) */
  "tooltip-surface": { intents: true, styles: ["outline", "soft"], sizes: true },
  "popover-surface": { sizes: true },
  "navigation-menu": { sizes: true },
  "navigation-list": {},
  "navigation-item": {},
  "navigation-trigger": { states: ["disabled", "active"] },
  "navigation-link": { states: ["disabled", "active"] },
  "navigation-content": {},
  "navigation-viewport": {},
  "navigation-indicator": {},
};

export const cssCache = new Map<string, string>();
export function skin(adapter: string): string {
  let css = cssCache.get(adapter);
  if (css === undefined) cssCache.set(adapter, (css = compileAdapter(adapter)));
  return css;
}

/**
 * Everything emitted for `selector`, rebuilt as one nested block: the
 * `uniskin` sublayer makes Tailwind write `.ui-x:hover` as its own rule where
 * it used to nest `&:hover`, and repeat a selector across several blocks.
 */
export function ruleBlock(
  css: string,
  selector: string,
  keep: (nested: string) => boolean = () => true,
): string {
  const own = new RegExp(`^${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![-\\w])`);
  const lines: string[] = [];
  const stack: string[] = [];
  let buffer = "";
  let parens = 0;
  let open = "";
  const close = () => {
    if (open) lines.push("    }".repeat(open.split("{").length - 1));
    open = "";
  };
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (ch === "(") parens++;
    if (ch === ")") parens--;
    if (ch === "{") {
      stack.push(buffer.trim());
      buffer = "";
    } else if (ch === "}" || (ch === ";" && parens === 0)) {
      const declaration = buffer.trim();
      buffer = "";
      const at = stack.filter((c) => c.startsWith("@") && !c.startsWith("@layer"));
      const rules = stack.filter((c) => !c.startsWith("@"));
      const chain = rules.slice(1).reduce(
        (parent, child) => (child.includes("&") ? child.replaceAll("&", parent) : `${parent} ${child}`),
        rules[0] ?? "",
      );
      const parts = chain.split(/,(?![^(]*\))/).map((part) => part.trim());
      const nested = parts.map((part) => part.replace(own, "&")).join(", ");
      if (declaration && rules.length && parts.every((part) => own.test(part)) && keep(nested)) {
        const context = [...at, ...(nested === "&" ? [] : [nested])];
        const key = context.map((c) => `    ${c} {`).join("\n");
        if (key !== open) {
          close();
          if (key) lines.push(key);
          open = key;
        }
        lines.push(`${"  ".repeat(context.length + 2)}${declaration};`);
      }
      if (ch === "}") stack.pop();
    } else buffer += ch;
  }
  close();
  if (lines.length === 0) throw new Error(`${selector} rule not found`);
  return [`${selector} {`, ...lines, "  }"].join("\n");
}

/** A rule's own content only: no modifier or state rules (the snapshot's scope). */
export function baseRule(css: string, selector: string): string {
  return ruleBlock(css, selector, (nested) => !/^&(\.ui-|:disabled|\[aria-)/.test(nested));
}
