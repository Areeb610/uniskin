import { buildExamples, KIND_LABEL, type Example } from "./examples";

const HEADER = `# Uniskin

> A Tailwind CSS v4 plugin: one set of ui-* classes, swappable skins. CSS only, no runtime JavaScript.

Install: pnpm add uniskin, then in your CSS: @import "tailwindcss"; @plugin "uniskin";

Rules for writing markup:
- Use only the classes listed below. Do not invent ui-* classes or modifiers.
- Combine a component with modifiers: class="ui-button ui-primary ui-outline ui-sm".
- Prefer native attributes for state (disabled, aria-busy, aria-selected); they are styled too.
- Uniskin adds no behaviour: your code handles keyboard, focus and ARIA.
- Use Tailwind utilities for layout and spacing.`;

/** A compact class reference for coding assistants, built from the vocabulary doc. */
export function buildLlmsTxt(vocabulary: string): string {
  const examples = buildExamples(vocabulary);
  const components = examples
    .filter((e) => e.kind === "component")
    .map((e) => [`### ${e.classes.join(", ")}`, e.blurb, "```html", e.markup, "```"].join("\n"));
  const modifiers = (kind: Example["kind"]) =>
    `- ${KIND_LABEL[kind]}: ${examples.filter((e) => e.kind === kind).flatMap((e) => e.classes).join(", ")}`;
  return [
    HEADER,
    "## Modifiers",
    (["intent", "style", "size", "state"] as const).map(modifiers).join("\n"),
    "## Components",
    ...components,
  ].join("\n\n") + "\n";
}
