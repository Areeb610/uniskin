import { describe, expect, it } from "vitest";
import { checkAdapter } from "uniskin/conformance";
import bootstrapAdapter from "@uniskin/bootstrap";
import { compileAdapter, compileWithFiles } from "./compile.js";
import { ADAPTERS, skin, ruleBlock } from "./skin-helpers.js";

describe("ui-collapsible (vocabulary v1.29)", () => {
  for (const adapter of ADAPTERS) {
    describe(adapter, () => {
      it("hides the native marker and draws a CSS chevron on the trigger", () => {
        const block = ruleBlock(skin(adapter), ".ui-collapsible-trigger");
        expect(block).toContain("::-webkit-details-marker");
        expect(block).toContain("list-style: none");
        expect(block).toContain("&::after");
        expect(block).toContain(":focus-visible");
      });

      it("reads the open state from [open] on a details root and aria-expanded on a button trigger", () => {
        const css = skin(adapter);
        expect(ruleBlock(css, ".ui-collapsible")).toContain("&[open] > .ui-collapsible-trigger::after");
        expect(ruleBlock(css, ".ui-collapsible-trigger")).toContain('&[aria-expanded="true"]::after');
      });

      it("restates the hidden attribute so the panel's display does not override it", () => {
        expect(ruleBlock(skin(adapter), ".ui-collapsible-panel")).toContain("&[hidden]");
      });
    });
  }

  it("reveal animation and the trigger transitions switch off under reduced motion", () => {
    const css = skin("default");
    expect(css).toMatch(/@keyframes ui-collapsible-reveal/);
    expect(ruleBlock(css, ".ui-collapsible-panel")).toMatch(
      /prefers-reduced-motion: reduce\)\s*\{[^}]*animation: none/,
    );
    expect(ruleBlock(css, ".ui-collapsible-trigger")).toMatch(
      /prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/,
    );
  });

  it("hooks are read with fallbacks in the default theme", () => {
    const css = skin("default");
    for (const hook of ["--ui-collapsible-pad-x", "--ui-collapsible-pad-y"])
      expect(ruleBlock(css, ".ui-collapsible-trigger")).toContain(`var(${hook},`);
    expect(ruleBlock(css, ".ui-collapsible")).toContain("var(--ui-collapsible-border,");
    expect(ruleBlock(css, ".ui-collapsible-trigger")).toContain("var(--ui-collapsible-hover,");
  });

  it("sizes set the padding variables and intents only set colour variables", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-collapsible.ui-sm")).toContain("--ui-collapsible-pad-y: 0.5rem");
    expect(ruleBlock(css, ".ui-collapsible.ui-lg")).toContain("--ui-collapsible-pad-y: 1rem");
    expect(ruleBlock(css, ".ui-collapsible.ui-primary")).toContain("--ui-c-text:");
    expect(ruleBlock(css, ".ui-collapsible.ui-primary")).not.toContain("border-color");
  });

  it('prefix: "uk" renames the classes, nested references and the reveal keyframes', () => {
    const css = compileWithFiles(
      {
        "index.html":
          '<div class="uk-collapsible"><button class="uk-collapsible-trigger" aria-expanded="false">a</button><div class="uk-collapsible-panel" hidden>b</div></div>',
      },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-collapsible-trigger[aria-expanded=\"true\"]::after");
    expect(css).toContain("@keyframes uk-collapsible-reveal");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-hover-card (vocabulary v1.30)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: the content is hidden until the wrapper is hovered or focused`, () => {
      const css = skin(adapter);
      const content = ruleBlock(css, ".ui-hover-card-content");
      expect(content).toContain("visibility: hidden");
      expect(content).toContain("opacity: 0");
      expect(ruleBlock(css, ".ui-hover-card")).toContain("&:hover > .ui-hover-card-content");
      expect(ruleBlock(css, ".ui-hover-card")).toContain("&:focus-within > .ui-hover-card-content");
      expect(css).toContain(".ui-hover-card-content.ui-active");
    });
  }

  it("placements are logical attribute selectors, with start and end flipping in RTL", () => {
    const content = ruleBlock(skin("default"), ".ui-hover-card-content");
    expect(content).toContain('&[data-placement="top"]');
    expect(content).toContain('&[data-placement="start"]');
    expect(content).toContain("inset-inline-end: calc(100% + var(--ui-hover-card-gap, 0.5rem))");
    expect(content).toContain('&[data-placement="end"]');
    expect(content).toContain("inset-inline-start: calc(100% + var(--ui-hover-card-gap, 0.5rem))");
    expect(content).not.toMatch(/\bleft:|\bright:/);
  });

  it("hover opens after a delay, focus opens at once, and the fade is off under reduced motion", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-hover-card")).toContain("transition-delay: 0.3s");
    expect(ruleBlock(css, ".ui-hover-card")).toContain("transition-delay: 0s");
    expect(ruleBlock(css, ".ui-hover-card-content")).toMatch(
      /prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/,
    );
  });

  it("hooks are read with fallbacks in the default theme", () => {
    const content = ruleBlock(skin("default"), ".ui-hover-card-content");
    for (const hook of ["--ui-hover-card-w", "--ui-hover-card-pad", "--ui-hover-card-gap", "--ui-hover-card-shadow"])
      expect(content).toContain(`var(${hook},`);
  });

  it('prefix: "uk" renames the wrapper, content and nested hover selectors', () => {
    const css = compileWithFiles(
      {
        "index.html":
          '<span class="uk-hover-card"><a href="#">a</a><span class="uk-hover-card-content" data-placement="top">b</span></span>',
      },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-hover-card:hover > .uk-hover-card-content");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-toggle and ui-toggle-group (vocabulary v1.31)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: a pressed toggle keeps its look over hover`, () => {
      const css = skin(adapter);
      /* the hover fill only applies to unpressed toggles, so it cannot repaint a pressed one */
      expect(css).toMatch(/\.ui-toggle:hover:not\(\.ui-active\):not\(\[aria-pressed="?true"?\]\)/);
      expect(ruleBlock(css, ".ui-toggle")).toContain('&[aria-pressed="true"]');
    });
  }

  it("the default pressed state adds weight and an inset edge as well as the soft fill", () => {
    const css = skin("default");
    const block = ruleBlock(css, ".ui-toggle");
    expect(block).toContain("font-weight: 600");
    expect(block).toContain("inset 0 -2px 0");
    expect(block).toContain("var(--ui-c-soft)");
  });

  it("a toggle group joins its children like a button group and raises the pressed child", () => {
    const css = skin("default");
    const group = ruleBlock(css, ".ui-toggle-group");
    expect(group).toContain("& > .ui-toggle");
    expect(group).toContain("margin-inline-start: -1px");
    expect(group).toContain("z-index: 1");
    expect(group).toContain('&[data-orientation="vertical"]');
    expect(group).toContain("var(--ui-toggle-group-radius,");
  });

  it("hooks are read with fallbacks in the default theme", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-toggle")).toContain("var(--ui-toggle-border,");
    expect(ruleBlock(css, ".ui-toggle")).toContain("var(--ui-toggle-hover,");
  });

  it('prefix: "uk" renames the toggle group, the child reference and the pressed selectors', () => {
    const css = compileWithFiles(
      {
        "index.html":
          '<div class="uk-toggle-group" role="group"><button class="uk-toggle" aria-pressed="true">a</button><button class="uk-toggle uk-primary">b</button></div>',
      },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-toggle-group > .uk-toggle");
    expect(css).toContain(".uk-toggle.uk-active");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-command (vocabulary v1.32)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: the highlight has a fill and an inline-start bar, not colour alone`, () => {
      const css = skin(adapter);
      expect(css).toContain(".ui-command-item[data-highlighted]");
      expect(ruleBlock(css, ".ui-command-item")).toContain("border-inline-start: 2px solid transparent");
      expect(ruleBlock(css, ".ui-command-item")).toContain("border-inline-start-color");
    });
  }

  it("the list scrolls inside a maximum height, and hidden items and empty states really hide", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-command-list")).toContain("overflow-y: auto");
    expect(ruleBlock(css, ".ui-command-list")).toContain("var(--ui-command-max-h,");
    expect(ruleBlock(css, ".ui-command-item")).toContain("&[hidden]");
    expect(ruleBlock(css, ".ui-command-group")).toContain("&[hidden]");
    expect(ruleBlock(css, ".ui-command-empty")).toContain("&[hidden]");
  });

  it("the item disabled state blocks pointer input; intents only set the label colour variable", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-command-item")).toContain("pointer-events: none");
    expect(ruleBlock(css, ".ui-command-item.ui-danger")).toContain("--ui-c-text:");
    expect(ruleBlock(css, ".ui-command-item.ui-danger")).not.toContain("border-color");
  });

  it("hooks are read with fallbacks in the default theme", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-command")).toContain("var(--ui-command-w,");
    expect(ruleBlock(css, ".ui-command")).toContain("var(--ui-command-border,");
    expect(ruleBlock(css, ".ui-command-item")).toContain("var(--ui-command-hover,");
  });

  it('prefix: "uk" renames the palette parts and the highlight selectors', () => {
    const css = compileWithFiles(
      {
        "index.html":
          '<div class="uk-command"><div class="uk-command-input"><input></div><div class="uk-command-list"><button class="uk-command-item" data-highlighted>a</button></div><p class="uk-command-empty" hidden>b</p></div>',
      },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-command-item[data-highlighted]");
    expect(css).toContain(".uk-command-empty[hidden]");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-tag and ui-tag-remove (vocabulary v1.34)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: the remove ring takes the chip's text colour, so it holds on every fill`, () => {
      expect(ruleBlock(skin(adapter), ".ui-tag-remove")).toContain("outline: 2px solid currentColor");
    });
  }

  it("the remove control is a button that fills its chip without a border of its own", () => {
    const block = ruleBlock(skin("default"), ".ui-tag-remove");
    expect(block).toContain("border: 0");
    expect(block).toContain("border-radius: 9999px");
    expect(block).toContain("background-color: transparent");
  });

  it("disabled chips stop pointer input and the sizes set the type", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-tag")).toContain("pointer-events: none");
    expect(ruleBlock(css, ".ui-tag.ui-sm")).toContain("font-size: 0.75rem");
    expect(ruleBlock(css, ".ui-tag.ui-lg")).toContain("font-size: 0.9375rem");
  });

  it("intents only set colour variables and the radius is a hook", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-tag.ui-primary")).toContain("--ui-c:");
    expect(ruleBlock(css, ".ui-tag.ui-primary")).not.toContain("padding");
    expect(ruleBlock(css, ".ui-tag")).toContain("var(--ui-tag-radius,");
  });

  it('prefix: "uk" renames the chip and its remove control', () => {
    const css = compileWithFiles(
      {
        "index.html":
          '<span class="uk-tag uk-primary uk-soft">a<button class="uk-tag-remove" aria-label="Remove a">x</button></span>',
      },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-tag-remove");
    expect(css).toContain(".uk-tag.uk-soft");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-combobox and its parts (vocabulary v1.34)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: the popup opens from aria-expanded, data-open or ui-active`, () => {
      const css = skin(adapter);
      expect(css).toContain(".ui-combobox[data-open] > .ui-combobox-list");
      expect(css).toContain(".ui-combobox.ui-active > .ui-combobox-list");
      expect(css).toContain('.ui-combobox:has( > .ui-combobox-input[aria-expanded="true"]) > .ui-combobox-list');
    });
  }

  it("the highlight comes from data-highlighted and the selection from aria-selected", () => {
    const css = skin("default");
    expect(css).toContain(".ui-combobox-option[data-highlighted]");
    expect(css).toContain('.ui-combobox-option[aria-selected="true"] > svg');
    expect(ruleBlock(css, ".ui-combobox-option")).toContain("visibility: hidden");
  });

  it("loading replaces the chevron with a spinner that uses the shared spin keyframes", () => {
    const css = skin("default");
    expect(css).toContain(".ui-combobox.ui-loading > .ui-combobox-trigger");
    expect(css).toContain(".ui-combobox.ui-loading::after");
    expect(css).toContain("animation: ui-spin 0.8s linear infinite");
    expect(css).toMatch(/@keyframes ui-spin/);
  });

  it("the popup is hidden with visibility, so it leaves the tab order and the accessibility tree", () => {
    const block = ruleBlock(skin("default"), ".ui-combobox-list");
    expect(block).toContain("visibility: hidden");
    expect(block).toContain("overflow-y: auto");
    expect(block).toContain("var(--ui-combobox-max-h,");
  });

  it("the input keeps its own focus ring because the field ring alone is not per control", () => {
    expect(ruleBlock(skin("default"), ".ui-combobox-input")).toContain("&:focus-visible");
  });

  it('prefix: "uk" renames the field, popup and option parts', () => {
    const css = compileWithFiles(
      {
        "index.html":
          '<div class="uk-combobox" data-open><input class="uk-combobox-input"><div class="uk-combobox-list"><div class="uk-combobox-option" data-highlighted>a</div></div><p class="uk-combobox-empty" hidden>b</p></div>',
      },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-combobox[data-open] > .uk-combobox-list");
    expect(css).toContain(".uk-combobox-option[data-highlighted]");
    expect(css).toContain("@keyframes uk-spin");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("intent border pin (--ui-c-border)", () => {
  it("badge, alert and the outline card read it, with the accent as the fallback", () => {
    const css = skin("default");
    const pin = "var(--ui-c-border, var(--ui-c))";
    expect(ruleBlock(css, ".ui-badge")).toContain(`border: 1px solid ${pin}`);
    expect(ruleBlock(css, ".ui-alert")).toContain(`border: 1px solid ${pin}`);
    expect(ruleBlock(css, ".ui-card")).toContain(`border-color: ${pin}`);
  });

  it("an intent defines the pin from --ui-<intent>-border", () => {
    expect(skin("default")).toContain("--ui-c-border: var(--ui-primary-border, var(--ui-c))");
  });
});

describe("ui-progress (roadmap 0.5.0)", () => {
  for (const adapter of ADAPTERS) {
    describe(adapter, () => {
      it("styles the native progress pseudo-elements", () => {
        const block = ruleBlock(skin(adapter), ".ui-progress");
        expect(block).toContain("appearance: none");
        expect(block).toContain("&::-webkit-progress-bar");
        expect(block).toContain("&::-webkit-progress-value");
        expect(block).toContain("&::-moz-progress-bar");
      });

      it("slides a bar for :indeterminate", () => {
        const block = ruleBlock(skin(adapter), ".ui-progress");
        expect(block).toContain("&:indeterminate");
        expect(block).toContain("ui-progress-slide");
      });
    });
  }

  it("reads its hooks with fallbacks and stays visible with no intent", () => {
    const block = ruleBlock(skin("default"), ".ui-progress");
    expect(block).toContain("var(--ui-progress-h,");
    expect(block).toContain("var(--ui-progress-track,");
    expect(block).toContain("var(--ui-progress-bar, var(--ui-c-text))");
  });

  it("the shadcn and daisyUI tracks follow the intent colour", () => {
    expect(ruleBlock(skin("shadcn"), ".ui-progress")).toContain("--ui-progress-track");
    expect(ruleBlock(skin("daisyui"), ".ui-progress")).toContain("--ui-progress-track");
  });

  it("indeterminate motion is replaced under reduced motion", () => {
    const css = skin("default");
    expect(css).toMatch(/@keyframes ui-progress-slide/);
    const block = ruleBlock(css, ".ui-progress");
    expect(block).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/);
    expect(block).toMatch(/animation: none/);
  });

  it('prefix: "uk" renames the class and the slide keyframes', () => {
    const css = compileWithFiles(
      { "index.html": '<progress class="uk-progress uk-primary" aria-label="x"></progress>' },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-progress");
    expect(css).toContain("@keyframes uk-progress-slide");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-tooltip (roadmap 0.6.0)", () => {
  for (const adapter of ADAPTERS) {
    describe(adapter, () => {
      it("is hidden until the anchor is hovered or focused", () => {
        const bubble = ruleBlock(skin(adapter), ".ui-tooltip");
        expect(bubble).toContain("visibility: hidden");
        expect(bubble).toContain("opacity: 0");
        const anchor = ruleBlock(skin(adapter), ".ui-tooltip-anchor");
        expect(anchor).toContain("&:hover > .ui-tooltip");
        expect(anchor).toContain("&:focus-within > .ui-tooltip");
      });

      it("places by data-placement, with logical properties for start and end", () => {
        const bubble = ruleBlock(skin(adapter), ".ui-tooltip");
        for (const p of ["bottom", "start", "end"]) expect(bubble).toContain(`[data-placement="${p}"]`);
        expect(bubble).toContain("inset-inline-end");
        expect(bubble).toContain("inset-inline-start");
      });
    });
  }

  it("reads its hooks with fallbacks", () => {
    const bubble = ruleBlock(skin("default"), ".ui-tooltip");
    for (const hook of ["--ui-tooltip-gap", "--ui-tooltip-arrow", "--ui-tooltip-max-w"])
      expect(bubble).toContain(`var(${hook},`);
    expect(bubble).toContain("var(--ui-tooltip-bg, var(--ui-c))");
    expect(bubble).toContain("var(--ui-tooltip-fg, var(--ui-on-c))");
  });

  it("ui-active forces the bubble visible and [hidden] hides it", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-tooltip")).toContain("&.ui-active");
    expect(ruleBlock(css, ".ui-tooltip")).toContain("&[hidden]");
  });

  it("the fade is disabled under reduced motion", () => {
    expect(ruleBlock(skin("default"), ".ui-tooltip")).toMatch(
      /prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/,
    );
  });

  it('prefix: "uk" renames the anchor, bubble and the nested anchor selectors', () => {
    const css = compileWithFiles(
      { "index.html": '<span class="uk-tooltip-anchor"><button>x</button><span class="uk-tooltip uk-soft" role="tooltip">t</span></span>' },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-tooltip-anchor");
    expect(ruleBlock(css, ".uk-tooltip-anchor")).toContain("&:hover > .uk-tooltip");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-toast (roadmap 0.6.0)", () => {
  for (const adapter of ADAPTERS) {
    describe(adapter, () => {
      it("the region is fixed, stacks, and never blocks the page", () => {
        const region = ruleBlock(skin(adapter), ".ui-toast-region");
        expect(region).toContain("position: fixed");
        expect(region).toContain("pointer-events: none");
        expect(region).toContain("env(safe-area-inset-bottom");
        for (const p of ['^="top"', '$="start"', '$="center"'])
          expect(region).toContain(`[data-placement${p}]`);
      });

      it("the toast takes the pointer and enters with @starting-style", () => {
        const toast = ruleBlock(skin(adapter), ".ui-toast");
        expect(toast).toContain("pointer-events: auto");
        expect(toast).toContain("@starting-style");
        expect(toast).toContain("transition: opacity");
      });

      it("intents set variables only, so they cannot compete with the styles", () => {
        const block = ruleBlock(skin(adapter), ".ui-toast.ui-success");
        const paints = block.split("\n").filter((l) => /^ {4}(background-color|border-color|color):/.test(l));
        expect(paints, "paint declarations in the intent rule").toEqual([]);
        expect(block).toContain("--ui-toast-edge");
      });
    });
  }

  it("reads its hooks with fallbacks", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-toast-region")).toContain("var(--ui-toast-gap,");
    expect(ruleBlock(css, ".ui-toast-region")).toContain("var(--ui-toast-offset,");
    expect(ruleBlock(css, ".ui-toast")).toContain("var(--ui-toast-shadow,");
  });

  it("the neutral toast has an edge, because a shadow vanishes on dark surfaces", () => {
    expect(ruleBlock(skin("default"), ".ui-toast")).toContain("border: 1px solid var(--ui-toast-edge)");
  });

  it("has no ghost style, and [hidden] removes a toast", () => {
    const css = skin("default");
    expect(css).not.toContain(".ui-toast.ui-ghost");
    expect(ruleBlock(css, ".ui-toast")).toContain("&[hidden]");
  });

  it("the enter transition is disabled under reduced motion", () => {
    expect(ruleBlock(skin("default"), ".ui-toast")).toMatch(
      /prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/,
    );
  });

  it('prefix: "uk" renames the toast, the region and the pulse keyframes', () => {
    const css = compileWithFiles(
      { "index.html": '<div class="uk-toast-region"><div class="uk-toast uk-loading">x</div></div>' },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-toast-region");
    expect(css).toContain(".uk-toast");
    expect(css).toContain("uk-pulse");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-dropdown / ui-menu (roadmap 0.7.0)", () => {
  for (const adapter of ADAPTERS) {
    describe(adapter, () => {
      it("the panel is hidden by default and opens on each documented mechanism", () => {
        const css = skin(adapter);
        const rest = ruleBlock(css, ".ui-dropdown");
        expect(rest).toContain("visibility: hidden");
        for (const open of ["&[open] > .ui-menu", "&.ui-active > .ui-menu", '[aria-expanded="true"]', ":popover-open"])
          expect(rest, open).toContain(open);
      });

      it("opening shows at once, so a script can focus the first item in the same tick", () => {
        const rest = ruleBlock(skin(adapter), ".ui-dropdown");
        expect(rest).toMatch(/transition: opacity 0\.12s ease, visibility 0s;/);
        expect(rest).toMatch(/transition: opacity 0\.12s ease, visibility 0s linear 0\.12s;/);
      });

      it("a menu is a plain list when not inside a dropdown", () => {
        const menu = ruleBlock(skin(adapter), ".ui-menu");
        expect(menu).not.toContain("position: absolute");
        expect(menu).toContain("border: 1px solid");
      });
    });
  }

  it("items honour :hover, :focus-visible and data-highlighted, with a ring", () => {
    const item = ruleBlock(skin("default"), ".ui-menu-item");
    expect(item).toContain("&:hover, &:focus-visible, &[data-highlighted]");
    expect(item).toContain("outline: 2px solid var(--ui-ring)");
  });

  it("the check mark has empty alt text and the transition respects reduced motion", () => {
    const item = ruleBlock(skin("default"), ".ui-menu-item");
    expect(item).toContain('/ ""');
    expect(item).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/);
  });

  it("the panel's open and close transitions are disabled under reduced motion", () => {
    expect(ruleBlock(skin("default"), ".ui-dropdown")).toMatch(
      /prefers-reduced-motion: reduce\)\s*\{[^}]*\.ui-menu[^}]*transition: none/,
    );
  });

  it("has no outline style on the menu or its items", () => {
    const css = skin("default");
    expect(css).not.toContain(".ui-menu.ui-outline");
    expect(css).not.toContain(".ui-menu-item.ui-outline");
  });

  it('prefix: "uk" renames the dropdown, the menu and its parts', () => {
    const css = compileWithFiles(
      { "index.html": '<div class="uk-dropdown"><div class="uk-menu"><button class="uk-menu-item">a</button><div class="uk-menu-label">b</div><hr class="uk-menu-separator"></div></div>' },
      'prefix: "uk";',
    );
    for (const c of [".uk-dropdown", ".uk-menu", ".uk-menu-item", ".uk-menu-label", ".uk-menu-separator"])
      expect(css).toContain(c);
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-avatar / ui-skeleton / ui-separator (roadmap 0.8.0)", () => {
  it("the avatar is a circle sized by --ui-avatar-size, and sizes only set the variable", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-avatar")).toContain("border-radius: 9999px");
    expect(ruleBlock(css, ".ui-avatar.ui-lg")).toContain("--ui-avatar-size");
    expect(ruleBlock(css, ".ui-avatar.ui-lg")).not.toContain("width:");
  });

  it("the skeleton shimmers with a gradient, and sizes only set variables", () => {
    const css = skin("default");
    const sk = ruleBlock(css, ".ui-skeleton");
    expect(sk).toContain("ui-skeleton-shimmer");
    expect(sk).toContain("background-image");
    expect(sk).toContain("--ui-skeleton-radius");
    expect(ruleBlock(css, ".ui-skeleton.ui-lg")).toContain("--ui-skeleton-h");
    expect(ruleBlock(css, ".ui-skeleton.ui-lg")).not.toMatch(/(^|\s)(width|height):/);
  });

  it("the text and circle shapes have their own geometry and sizes", () => {
    const css = skin("default");
    expect(ruleBlock(css, ".ui-skeleton-text")).toContain("height: var(--ui-skeleton-h, 1em)");
    expect(ruleBlock(css, ".ui-skeleton-text.ui-lg")).toContain("--ui-skeleton-h");
    const circle = ruleBlock(css, ".ui-skeleton-circle");
    expect(circle).toContain("width: var(--ui-skeleton-w, 2.5rem)");
    expect(circle).toContain("height: var(--ui-skeleton-h, var(--ui-skeleton-w, 2.5rem))");
    expect(circle).toContain("border-radius: var(--ui-skeleton-radius, 9999px)");
    expect(ruleBlock(css, ".ui-skeleton-circle.ui-lg")).toContain("--ui-skeleton-w");
  });

  it("the skeleton shimmer stops under reduced motion", () => {
    for (const cls of [".ui-skeleton", ".ui-skeleton-text", ".ui-skeleton-circle"])
      expect(ruleBlock(skin("default"), cls)).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^}]*animation: none/);
  });

  it("the separator has a vertical form on aria-orientation and data-orientation", () => {
    const sep = ruleBlock(skin("default"), ".ui-separator");
    expect(sep).toContain('[aria-orientation="vertical"]');
    expect(sep).toContain('[data-orientation="vertical"]');
  });

  it('prefix: "uk" renames the avatar, skeleton shapes, separator and shimmer keyframes', () => {
    const css = compileWithFiles(
      { "index.html": '<span class="uk-avatar">A</span><i class="uk-skeleton"></i><i class="uk-skeleton-text"></i><i class="uk-skeleton-circle"></i><hr class="uk-separator">' },
      'prefix: "uk";',
    );
    for (const c of [".uk-avatar", ".uk-skeleton", ".uk-skeleton-text", ".uk-skeleton-circle", ".uk-separator", "uk-skeleton-shimmer"])
      expect(css).toContain(c);
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-spinner (roadmap 1.2.0)", () => {
  it("rotates, takes its arc colour from the intent, and sizes only set variables", () => {
    const css = skin("default");
    const sp = ruleBlock(css, ".ui-spinner");
    expect(sp).toContain("ui-spin");
    expect(sp).toContain("border-top-color");
    expect(ruleBlock(css, ".ui-spinner.ui-lg")).toContain("--ui-spinner-size");
    expect(ruleBlock(css, ".ui-spinner.ui-lg")).not.toMatch(/(^|\s)(width|height):/);
  });

  it("stops rotating under reduced motion", () => {
    expect(ruleBlock(skin("default"), ".ui-spinner")).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^}]*animation: none/);
  });

  it('prefix: "uk" renames the class and the spin keyframes', () => {
    const css = compileWithFiles({ "index.html": '<span class="uk-spinner uk-primary"></span>' }, 'prefix: "uk";');
    expect(css).toContain(".uk-spinner");
    expect(css).toContain("uk-spin");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-popover (roadmap 1.2.0)", () => {
  it("is a bordered surface that fades, anchors with data-placement, and sizes only set variables", () => {
    const css = skin("default");
    const p = ruleBlock(css, ".ui-popover");
    expect(p).toContain("border: 1px solid");
    expect(p).toContain("allow-discrete");
    expect(p).toContain("position-area");
    expect(p).toContain("position-try-fallbacks");
    expect(ruleBlock(css, ".ui-popover.ui-lg")).toContain("--ui-popover-pad");
    expect(ruleBlock(css, ".ui-popover.ui-lg")).not.toMatch(/(^|\s)(width|padding):/);
  });

  it("drops the fade under reduced motion", () => {
    expect(ruleBlock(skin("default"), ".ui-popover")).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/);
  });

  it('prefix: "uk" renames the class', () => {
    const css = compileWithFiles({ "index.html": '<div class="uk-popover uk-lg" popover></div>' }, 'prefix: "uk";');
    expect(css).toContain(".uk-popover");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-kbd (roadmap 1.4.0)", () => {
  it("is an inline monospace key with a raised bottom edge, and sizes only scale it", () => {
    const css = skin("default");
    const k = ruleBlock(css, ".ui-kbd");
    expect(k).toContain("font-family: ui-monospace");
    expect(k).toContain("white-space: nowrap");
    expect(k).toContain("border-bottom-width: 2px");
    expect(k).toContain("background-color: var(--ui-kbd-bg, var(--ui-surface-muted))");
    expect(k).toContain("border-radius: var(--ui-kbd-radius, calc(var(--ui-radius) * 0.5))");
    expect(k).not.toContain("animation:");
    expect(ruleBlock(css, ".ui-kbd.ui-lg")).toContain("font-size");
    expect(ruleBlock(css, ".ui-kbd.ui-lg")).toContain("padding");
  });

  it('prefix: "uk" renames the class', () => {
    const css = compileWithFiles({ "index.html": '<kbd class="uk-kbd uk-lg">K</kbd>' }, 'prefix: "uk";');
    expect(css).toContain(".uk-kbd");
    expect(css).toContain(".uk-kbd.uk-lg");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-breadcrumb / ui-pagination (roadmap 0.8.0)", () => {
  it("breadcrumb separators are decorative: empty alt text, between items only", () => {
    const bc = ruleBlock(skin("default"), ".ui-breadcrumb");
    expect(bc).toContain("& > li + li::before");
    expect(bc).toContain('content: "/" / ""');
    expect(bc).toContain('[aria-current="page"]');
  });

  it("the current page is filled from the pagination's colour variables", () => {
    const item = ruleBlock(skin("default"), ".ui-pagination-item");
    expect(item).toContain('&[aria-current="page"]');
    expect(item).toContain("background-color: var(--ui-c)");
    expect(item).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/);
  });

  it("intents on the list set variables only", () => {
    const block = ruleBlock(skin("default"), ".ui-pagination.ui-success");
    expect(block.split("\n").filter((l) => /^ {4}(background-color|border-color|color):/.test(l))).toEqual([]);
  });

  it('prefix: "uk" renames them', () => {
    const css = compileWithFiles(
      { "index.html": '<ol class="uk-breadcrumb"></ol><ul class="uk-pagination"><li class="uk-pagination-item"></li></ul>' },
      'prefix: "uk";',
    );
    for (const c of [".uk-breadcrumb", ".uk-pagination", ".uk-pagination-item"]) expect(css).toContain(c);
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-modal as a drawer (roadmap 0.8.0)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: data-placement docks the box to each edge and slides it in`, () => {
      const modal = ruleBlock(skin(adapter), ".ui-modal");
      for (const side of ["start", "end", "top", "bottom"]) expect(modal, side).toContain(`[data-placement="${side}"]`);
      expect(modal).toContain("translateX(-100%)");
      expect(modal).toContain("translateY(100%)");
      expect(modal).toContain("[data-placement][open] > .ui-modal-box");
    });
  }

  it("right-to-left flips the start and end slide", () => {
    expect(ruleBlock(skin("default"), ".ui-modal")).toContain(":dir(rtl)");
  });

  it("the slide transition is disabled under reduced motion", () => {
    const block = ruleBlock(skin("default"), ".ui-modal");
    expect(block).toMatch(/prefers-reduced-motion: reduce\) \{\s*transition: none/);
    expect(block).toMatch(
      /prefers-reduced-motion: reduce\) \{\s*&\[data-placement\] > \.ui-modal-box \{\s*transition: none/,
    );
  });
});

describe("ui-slider (roadmap 0.8.0)", () => {
  it("styles the track and the thumb for both WebKit/Blink and Firefox", () => {
    const sl = ruleBlock(skin("default"), ".ui-slider");
    for (const part of ["-webkit-slider-runnable-track", "-moz-range-track", "-webkit-slider-thumb", "-moz-range-thumb"])
      expect(sl, part).toContain(`::${part}`);
  });

  it("paints the fill from --ui-slider-fill, defaulting to empty", () => {
    expect(ruleBlock(skin("default"), ".ui-slider")).toContain("var(--ui-slider-fill, 0%)");
  });

  it("keeps a keyboard focus ring", () => {
    expect(ruleBlock(skin("default"), ".ui-slider")).toContain("&:focus-visible");
  });

  it('prefix: "uk" renames it', () => {
    const css = compileWithFiles({ "index.html": '<input class="uk-slider uk-primary" type="range">' }, 'prefix: "uk";');
    expect(css).toContain(".uk-slider");
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("@uniskin/bootstrap", () => {
  it("defines every component and modifier: checkAdapter is complete", () => {
    const report = checkAdapter(bootstrapAdapter);
    expect(report.missing).toEqual([]);
    expect(report.unknownSlots).toEqual([]);
    expect(report.covered).toBe(report.total);
  });

  it("reads Bootstrap's variables with Bootstrap's own values as fallbacks", () => {
    const tokens = bootstrapAdapter.tokens as Record<string, string>;
    expect(tokens["--ui-primary"]).toBe("var(--bs-primary, #0d6efd)");
    expect(tokens["--ui-radius"]).toContain("var(--bs-border-radius, 0.375rem)");
    expect(tokens["--ui-surface"]).toContain("var(--bs-body-bg, #fff)");
  });

  it("follows Bootstrap's dark switch as well as Uniskin's", () => {
    const css = compileAdapter("bootstrap");
    expect(css).toContain('[data-bs-theme="dark"]');
    expect(css).toContain('[data-theme="dark"]');
  });

  it("the focus ring is solid, not Bootstrap's translucent glow, and controls have a 3:1 border", () => {
    const css = skin("bootstrap");
    expect(ruleBlock(css, ".ui-button")).toContain("0 0 0 0.125rem var(--ui-surface)");
    expect(ruleBlock(css, ".ui-input")).toContain("color-mix(in oklab, var(--ui-surface-fg) 55%");
  });

  it("is listed by the CLI and resolves from its shorthand", () => {
    expect(skin("bootstrap")).toContain(".ui-button");
  });
});

describe("ui-resizable (vocabulary v1.34)", () => {
  for (const adapter of ADAPTERS) {
    describe(adapter, () => {
      it("lays panels on either axis and bounds them with the min and max hooks", () => {
        const group = ruleBlock(skin(adapter), ".ui-resizable");
        expect(group).toContain('&[data-orientation="vertical"]');
        expect(group).toContain("flex-direction: column");
        const panel = ruleBlock(skin(adapter), ".ui-resizable-panel");
        expect(panel).toContain("var(--ui-resizable-min,");
        expect(panel).toContain("var(--ui-resizable-max,");
        expect(panel).toContain("overflow: auto");
      });

      it("keeps a 1px line inside a >=24px hit area, with grip and drag states", () => {
        const handle = ruleBlock(skin(adapter), ".ui-resizable-handle");
        expect(handle).toContain("min-inline-size: 1.5rem");
        expect(handle).toContain("var(--ui-resizable-line, 1px)");
        expect(handle).toContain('&[aria-orientation="horizontal"]');
        expect(handle).toContain("cursor: row-resize");
        expect(handle).toContain("[data-grip]::after");
        expect(handle).toContain("[data-dragging]");
        expect(handle).toContain("&:focus-visible");
      });

      it("borders panels under ui-outline and sizes the handle hit area", () => {
        const outline = ruleBlock(skin(adapter), ".ui-resizable.ui-outline");
        expect(outline).toContain("var(--ui-resizable-border");
        const group = ruleBlock(skin(adapter), ".ui-resizable");
        expect(group).toContain("&.ui-sm");
        expect(group).toContain("&.ui-lg");
      });
    });
  }

  it("compiles every part under a custom prefix", () => {
    const css = compileWithFiles(
      {
        "index.html":
          '<div class="uk-resizable uk-outline uk-lg" data-orientation="vertical">' +
          '<div class="uk-resizable-panel"></div>' +
          '<div class="uk-resizable-handle" role="separator"></div>' +
          "</div>",
      },
      'prefix: "uk";',
    );
    for (const name of ["resizable", "resizable-panel", "resizable-handle"])
      expect(css).toContain(`.uk-${name}`);
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("chart tokens", () => {
  const CHART = ["1", "2", "3", "4", "5", "6", "7", "8", "muted", "grid"].map((n) => `--ui-chart-${n}`);

  for (const adapter of ADAPTERS) {
    describe(adapter, () => {
      it("emits all ten chart tokens", () => {
        const css = skin(adapter);
        for (const name of CHART) expect(css, name).toContain(`${name}:`);
      });

      it("redefines the eight series colours for dark mode", () => {
        const css = skin(adapter);
        if (adapter === "daisyui") {
          /* daisyUI emits no dark block — its tokens are var(--color-*)
             aliases that re-resolve under each [data-theme] */
          for (const n of ["1", "2", "3", "4", "5", "6", "7"])
            expect(css).toContain(`--ui-chart-${n}: color-mix(in oklab, var(--color-`);
          /* no eighth theme colour exists — chart-8 is a plain value */
          expect(css).toContain("--ui-chart-8:");
          return;
        }
        const dark = css.slice(css.indexOf('[data-theme="dark"]'));
        for (const n of ["1", "8"]) expect(dark).toContain(`--ui-chart-${n}:`);
      });

      it("emits the legend, swatch and tooltip parts", () => {
        const css = skin(adapter);
        expect(css).toContain(".ui-chart-legend");
        expect(css).toContain(".ui-chart-swatch");
        expect(css).toContain(".ui-chart-tooltip");
      });
    });
  }

  it("auto-cycles the series colours across legend children in the default skin", () => {
    const legend = ruleBlock(skin("default"), ".ui-chart-legend");
    expect(legend).toContain(":nth-child(8n + 1)");
    expect(legend).toContain(":nth-child(8n)");
    expect(legend).toContain("--ui-chart-c");
  });
});

describe("ui-table states (sortable, sticky, drag)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: sortable headers, a sticky column, and drag/drop cues`, () => {
      const css = skin(adapter);
      const sort = ruleBlock(css, ".ui-table-sort");
      expect(sort).toContain("cursor: pointer");
      expect(sort).toContain('&[aria-sort="ascending"]::after');
      expect(sort).toContain('&[aria-sort="descending"]::after');
      const table = ruleBlock(css, ".ui-table");
      expect(table).toContain('&[data-sticky="column"] th:first-child');
      expect(table).toContain('&[data-sticky="column"] td:first-child');
      expect(table).toContain("tr[data-dragging]");
      expect(table).toContain("tr.ui-drop-indicator");
      /* the selected row's non-colour cue */
      expect(table).toContain("[aria-selected='true'] > td:first-child");
      expect(table).toContain("inset 0.25rem 0 0 var(--ui-c-text)");
      const handle = ruleBlock(css, ".ui-drag-handle");
      expect(handle).toContain("cursor: grab");
      expect(handle).toContain("radial-gradient");
      const drop = ruleBlock(css, ".ui-drop-indicator");
      expect(drop).toContain("block-size: 2px");
      expect(drop).toContain("var(--ui-c-text)");
    });
  }

  it('prefix: "uk" renames the new parts and keeps the data attributes', () => {
    const css = compileWithFiles(
      { "index.html": '<table class="uk-table" data-sticky="column"><tr><th class="uk-table-sort" aria-sort="ascending">a</th></tr><tr><td><span class="uk-drag-handle"></span></td></tr></table><hr class="uk-drop-indicator">' },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-table-sort");
    expect(css).toContain(".uk-drag-handle");
    expect(css).toContain(".uk-drop-indicator");
    expect(css).toContain('[data-sticky="column"]');
    expect(css).not.toMatch(/\.ui-/);
  });
});

describe("ui-editor and ui-prose (vocabulary v1.34)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: a frame that lights on focus-within, with a pressed toolbar button`, () => {
      const css = skin(adapter);
      expect(css).toContain(".ui-editor:focus-within");
      /* the markers sit on the region; the frame reads them with :has (tailwind prints the space after ">") */
      expect(css).toContain('.ui-editor:has( > .ui-editor-content[aria-invalid="true"]');
      expect(css).toContain('.ui-editor:has( > .ui-editor-content[aria-readonly="true"])');
      const button = ruleBlock(css, ".ui-editor-button");
      expect(button).toContain('&[aria-pressed="true"]');
      expect(button).toContain("&:focus-visible");
    });
  }

  it("the default pressed button adds an inset bottom edge as well as the soft fill", () => {
    const block = ruleBlock(skin("default"), ".ui-editor-button");
    expect(block).toContain("var(--ui-c-soft)");
    expect(block).toContain("inset 0 -2px 0");
  });

  it("the placeholder shows on an empty region, with a fallback for editors that keep a break", () => {
    const css = skin("default");
    expect(css).toContain('.ui-editor-content[data-placeholder]:empty::before');
    expect(css).toContain(".ui-editor-content.is-empty::before");
    expect(css).toContain('content: attr(data-placeholder)');
  });

  it("the editor region takes its min and max height, padding and caret from hooks", () => {
    const block = ruleBlock(skin("default"), ".ui-editor-content");
    expect(block).toContain("var(--ui-editor-min-h,");
    expect(block).toContain("var(--ui-editor-max-h,");
    expect(block).toContain("var(--ui-editor-caret,");
  });

  it("prose sets a measure hook and styles every rich-content element", () => {
    const block = ruleBlock(skin("default"), ".ui-prose");
    expect(block).toContain("var(--ui-prose-w,");
    for (const tag of ["h1", "blockquote", "pre", "table", "hr"]) expect(skin("default")).toContain(`.ui-prose ${tag}`);
  });

  it('prefix: "uk" renames the editor parts and the pressed selector', () => {
    const out = compileWithFiles(
      {
        "index.html":
          '<div class="uk-editor"><div class="uk-editor-toolbar" role="toolbar"><button class="uk-editor-button" aria-pressed="true" aria-label="Bold">b</button></div><div class="uk-editor-content" data-placeholder="x"></div></div><article class="uk-prose"></article>',
      },
      'prefix: "uk";',
    );
    expect(out).toContain(".uk-editor-button[aria-pressed=\"true\"]");
    expect(out).toContain(".uk-editor-content");
    expect(out).toContain(".uk-prose");
    expect(out).not.toMatch(/\.ui-/);
  });
});

describe("ui-time-picker (date and time pickers)", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: the spinner, its columns and options are styled, with the option states`, () => {
      const css = skin(adapter);
      expect(css).toContain(".ui-time-picker.ui-sm");
      expect(css).toContain(".ui-time-picker-column");
      expect(css).toContain(".ui-time-picker-option.ui-active");
      expect(css).toContain(".ui-time-picker-option.ui-disabled");
    });
  }

  it("the default option states read aria-selected and aria-disabled as well as the classes", () => {
    const css = skin("default");
    expect(css).toContain('.ui-time-picker-option[aria-selected="true"]');
    expect(css).toContain('.ui-time-picker-option[aria-disabled="true"]');
  });

  it('prefix: "uk" renames the spinner column and its selected option', () => {
    const css = compileWithFiles(
      {
        "index.html":
          '<div class="uk-time-picker"><div class="uk-time-picker-column" role="listbox"><div class="uk-time-picker-option" role="option" aria-selected="true">9</div></div></div>',
      },
      'prefix: "uk";',
    );
    expect(css).toContain(".uk-time-picker-column");
    expect(css).toContain(".uk-time-picker-option.uk-active");
    expect(css).not.toMatch(/\.ui-time-picker/);
  });
});

describe("ui-calendar-select, ui-calendar-footer and the calendar week and preview additions", () => {
  for (const adapter of ADAPTERS) {
    it(`${adapter}: the header select and the footer are styled`, () => {
      const css = skin(adapter);
      expect(css).toContain(".ui-calendar-select");
      expect(css).toContain(".ui-calendar-footer");
    });
  }

  it("the calendar week column and hover preview are on the default skin", () => {
    const css = skin("default");
    expect(css).toContain('.ui-calendar-grid[data-week-numbers]');
    expect(css).toContain('data-range="preview"');
  });
});
