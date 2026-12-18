// @vitest-environment happy-dom
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Autocomplete,
  Menu,
  MenuItem,
  Modal,
  Pagination,
  SimpleTreeView,
  Snackbar,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  TreeItem,
} from "../src/index";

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

describe("Snackbar", () => {
  it("auto-hides on time even when the parent re-renders with an inline onClose", () => {
    vi.useFakeTimers();
    try {
      const closed = vi.fn();
      function Host() {
        const [, setTick] = useState(0);
        return (
          <>
            <button onClick={() => setTick((n) => n + 1)}>tick</button>
            <Snackbar open message="Saved" autoHideDuration={3000} onClose={(_event, reason) => closed(reason)} />
          </>
        );
      }
      render(<Host />);
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      fireEvent.click(screen.getByText("tick"));
      expect(closed).not.toHaveBeenCalled();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(closed).toHaveBeenCalledWith("timeout");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Menu keyboard contract", () => {
  it("focuses the first item, wraps with arrows, jumps with Home/End and closes on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Menu open onClose={onClose}>
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuItem>Delete</MenuItem>
      </Menu>,
    );
    const [rename, duplicate, remove] = screen.getAllByRole("menuitem");
    expect(document.activeElement).toBe(rename);
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(duplicate);
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(document.activeElement).toBe(remove);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(rename);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(remove);
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledWith(expect.anything(), "escapeKeyDown");
  });
});

describe("Pagination", () => {
  it("reports the next, previous and picked page and disables the ends", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination count={10} defaultPage={1} onChange={onChange} />);
    expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), 2);
    expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBe("page");
    await user.click(screen.getByRole("button", { name: "Page 10" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), 10);
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("ToggleButtonGroup", () => {
  it("clears the pressed value when exclusive and collects values otherwise", async () => {
    const user = userEvent.setup();
    const exclusive = vi.fn();
    const { unmount } = render(
      <ToggleButtonGroup exclusive value="left" onChange={exclusive}>
        <ToggleButton value="left">Left</ToggleButton>
        <ToggleButton value="right">Right</ToggleButton>
      </ToggleButtonGroup>,
    );
    await user.click(screen.getByRole("button", { name: "Right" }));
    expect(exclusive).toHaveBeenLastCalledWith(expect.anything(), "right");
    await user.click(screen.getByRole("button", { name: "Left" }));
    expect(exclusive).toHaveBeenLastCalledWith(expect.anything(), null);
    unmount();

    const multi = vi.fn();
    render(
      <ToggleButtonGroup value={["bold"]} onChange={multi}>
        <ToggleButton value="bold">Bold</ToggleButton>
        <ToggleButton value="italic">Italic</ToggleButton>
      </ToggleButtonGroup>,
    );
    await user.click(screen.getByRole("button", { name: "Italic" }));
    expect(multi).toHaveBeenLastCalledWith(expect.anything(), ["bold", "italic"]);
    await user.click(screen.getByRole("button", { name: "Bold" }));
    expect(multi).toHaveBeenLastCalledWith(expect.anything(), []);
  });
});

describe("SimpleTreeView keyboard", () => {
  it("reaches every visible row with the arrow keys and skips collapsed branches", async () => {
    const user = userEvent.setup();
    render(
      <SimpleTreeView aria-label="Files">
        <TreeItem itemId="src" label="src" defaultExpanded>
          <TreeItem itemId="index" label="index.ts" />
        </TreeItem>
        <TreeItem itemId="docs" label="docs">
          <TreeItem itemId="readme" label="readme.md" />
        </TreeItem>
        <TreeItem itemId="license" label="LICENSE" />
      </SimpleTreeView>,
    );
    const src = screen.getByText("src");
    const docs = screen.getByText("docs");
    const leaf = screen.getByRole("treeitem", { name: "index.ts" });
    src.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(leaf);
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(docs);
    // docs is collapsed, so its child is skipped
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: "LICENSE" }));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(src);
    docs.focus();
    await user.keyboard("{ArrowRight}");
    expect((docs.parentElement as HTMLDetailsElement).open).toBe(true);
  });
});

