import { INTENTS, SIZES, STATES, STYLES } from "./types.js";

const BUILTIN: readonly string[] = [...INTENTS, ...STYLES, ...SIZES, ...STATES];

/** Whether an adapter may use `name` for a variant of its own. */
export function isVariantName(name: string): boolean {
  return /^[a-z][a-z0-9-]*$/.test(name) && !BUILTIN.includes(name);
}
