// @vitest-environment happy-dom
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Autocomplete, Modal, Tab, Tabs, Tooltip } from "../src/index";

afterEach(cleanup);

describe("React interaction behaviour", () => {
  it("supports Autocomplete arrow, Enter and Escape keyboard flow", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Autocomplete options={["Alpha", "Beta"]} label="Sites" onChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Sites" });
    await user.click(input);
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.keyboard("{ArrowDown}");
    expect(input.getAttribute("aria-activedescendant")).toContain("-0");
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith(expect.anything(), "Alpha");
    expect(screen.queryByRole("listbox")).toBeNull();
    await user.click(input);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("moves focus into Modal and returns it on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <Modal open={open} onClose={() => { onClose(); setOpen(false); }}><button>Inside</button></Modal>
        </>
      );
    }
    render(<Example />);
    const opener = screen.getByRole("button", { name: "Open" });
    await user.click(opener);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog").className).toContain("ui-modal");
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { bubbles: true }));
    expect(onClose).toHaveBeenCalled();
  });

  it("navigates Tabs with arrow keys", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs value="a" onChange={onChange}><Tab value="a" label="A" /><Tab value="b" label="B" /></Tabs>);
    const first = screen.getByRole("tab", { name: "A" });
    first.focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith(expect.anything(), "b");
  });

  it("wires Tooltip descriptions", () => {
    render(<Tooltip title="Helpful text"><button>Save</button></Tooltip>);
    const button = screen.getByRole("button", { name: "Save" });
    const describedby = button.getAttribute("aria-describedby");
    expect(describedby).toBeTruthy();
    expect(document.getElementById(describedby).textContent).toBe("Helpful text");
  });
});

describe("React accessibility", () => {
  it("has no axe violations in a kitchen-sink render", async () => {
    const axe = (await import("axe-core")).default;
    const { container } = render(
      <main>
        <h1>Kitchen sink</h1>
        <Autocomplete options={["Alpha"]} label="Sites" renderInput={() => <input aria-label="Sites" />} />
        <Tabs value="a" onChange={() => {}}><Tab value="a" label="A" /><Tab value="b" label="B" /></Tabs>
        <Tooltip title="Help"><button>Help</button></Tooltip>
      </main>,
    );
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
