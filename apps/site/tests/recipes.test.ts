import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { INTENTS, SIZES, STATES, STYLES, VOCABULARY } from "uniskin/adapter";
import { CLASS_RE } from "../src/examples";

const KNOWN = new Set(
  [...VOCABULARY, ...INTENTS, ...STYLES, ...SIZES, ...STATES].map((n) => `ui-${n}`),
);
const dir = resolve(process.cwd(), "recipes/snippets");

describe("recipes", () => {
  it.each(readdirSync(dir))("%s uses only documented ui-* classes", (file) => {
    const used = [...readFileSync(join(dir, file), "utf8").matchAll(CLASS_RE)].map((m) => m[0]);
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((cls) => !KNOWN.has(cls))).toEqual([]);
  });
});
