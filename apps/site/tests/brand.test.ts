import { describe, expect, it } from "vitest";
import { defaultState, failures, fromBrand } from "../src/builder/model";

describe("start from a brand colour", () => {
  it.each(["#ffeb3b", "#000000", "#ffffff", "#e11d48", "#0ea5e9", "#777777", "#14532d"])(
    "%s keeps every primary and ring check passing in both modes",
    (brand) => {
      const state = fromBrand(defaultState(), brand);
      for (const palette of [state.light, state.dark]) {
        const failed = failures(palette).map((c) => c.id);
        expect(failed.filter((id) => id === "ring" || id.endsWith(":primary"))).toEqual([]);
      }
    },
  );

  it("keeps the brand colour itself when it is already readable", () => {
    expect(fromBrand(defaultState(), "#e11d48").light.intents.primary.fill).toBe("#e11d48");
  });
});
