import { readableOn } from "./color.js";
import type { Adapter } from "./types.js";

/** The foreground to use on `primary`, or an error that says what to pass. */
export function primaryForeground(primary: string, foreground?: string): string {
  if (foreground !== undefined) return foreground;
  const picked = readableOn(primary);
  if (picked) return picked;
  throw new Error(
    `[uniskin] Cannot pick a readable foreground for primary "${primary}". ` +
      "Use a hex, rgb(), hsl() or oklch() colour, or also set primary-foreground.",
  );
}

/**
 * Re-colour an adapter's primary intent. The adapter's `--ui-primary-*` pins
 * are dropped so hover, soft and border derive from the new colour again.
 * `--ui-brand` / `--ui-brand-fg` are what adapter rules that hardcode their
 * library's own primary (`var(--ui-brand, hsl(var(--primary)))`) pick up.
 * The input is not mutated.
 */
export function withPrimary(adapter: Adapter, primary: string, foreground?: string): Adapter {
  const vars = {
    "--ui-primary": primary,
    "--ui-primary-fg": primaryForeground(primary, foreground),
    "--ui-ring": "var(--ui-primary)",
    "--ui-brand": "var(--ui-primary)",
    "--ui-brand-fg": "var(--ui-primary-fg)",
  };
  const recolour = (tokens: Record<string, string> = {}) => ({
    ...Object.fromEntries(
      Object.entries(tokens).filter(([key]) => !/^--ui-primary(-|$)/.test(key)),
    ),
    ...vars,
  });
  return {
    ...adapter,
    tokens: recolour(adapter.tokens),
    darkTokens: {
      ...recolour(adapter.darkTokens),
      /* primary as text on a dark surface: lift it so a deep brand colour stays legible */
      "--ui-primary-text": "color-mix(in oklab, var(--ui-primary) 60%, var(--ui-surface-fg))",
    },
  };
}
