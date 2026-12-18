"use client";

import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useState,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { cx } from "./shared.js";

/* ---------------------------------------------------------------- overlays */

export interface ModalProps extends Omit<ComponentPropsWithoutRef<"div">, "onClose"> {
  open: boolean;
  onClose?: (event: SyntheticEvent, reason: "escapeKeyDown" | "backdropClick") => void;
}

/** A native modal dialog that centres whatever you put in it. */
export function Modal({ open, onClose, className, children, ...rest }: ModalProps) {
  if (!open) return null;
  return (
    <dialog
      {...(rest as ComponentPropsWithoutRef<"dialog">)}
      ref={(node) => {
        if (node && !node.open) node.showModal();
      }}
      className={cx("ui-modal", className)}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.(event, "escapeKeyDown");
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.(event, "backdropClick");
      }}
    >
      {children}
    </dialog>
  );
}

export const Fade = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div"> & { in?: boolean }>(function Fade(
  { in: shown, className, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cx("transition-opacity duration-200 starting:opacity-0", shown ? "opacity-100" : "invisible opacity-0", className)}
    />
  );
});

export function Backdrop({ open, className, ...rest }: ComponentPropsWithoutRef<"div"> & { open: boolean }) {
  return open ? <div {...rest} className={cx("fixed inset-0 z-50 flex items-center justify-center bg-black/50", className)} /> : null;
}

/* --------------------------------------------------------------- accordion */

export interface AccordionProps extends Omit<ComponentPropsWithoutRef<"details">, "onChange"> {
  expanded?: boolean;
  defaultExpanded?: boolean;
  onChange?: (event: SyntheticEvent, expanded: boolean) => void;
}

export function Accordion({ expanded, defaultExpanded, onChange, className, ...rest }: AccordionProps) {
  const [own, setOwn] = useState(Boolean(defaultExpanded));
  const open = expanded ?? own;
  return (
    <div className="ui-accordion">
      <details
        {...rest}
        open={open}
        className={cx("ui-accordion-item", className)}
        onToggle={(event) => {
          const next = event.currentTarget.open;
          if (next === open) return;
          setOwn(next);
          onChange?.(event, next);
        }}
      />
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function AccordionSummary({ expandIcon: _ignored, className, ...rest }: ComponentPropsWithoutRef<"summary"> & { expandIcon?: ReactNode }) {
  return <summary {...rest} className={cx("ui-accordion-trigger", className)} />;
}

export function AccordionDetails({ className, ...rest }: ComponentPropsWithoutRef<"div">) {
  return <div {...rest} className={cx("ui-accordion-panel", className)} />;
}

/* ----------------------------------------------------------------- stepper */

const StepContext = createContext({ active: false, completed: false });

export interface StepperProps extends ComponentPropsWithoutRef<"ol"> {
  activeStep?: number;
  orientation?: "horizontal" | "vertical";
  /** accepted for MUI compatibility; the skin draws the connector */
  connector?: ReactNode;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Stepper({ activeStep = 0, orientation = "horizontal", connector: _ignored, className, children, ...rest }: StepperProps) {
  return (
    <ol {...rest} className={cx("ui-steps ui-primary", className)} data-orientation={orientation === "vertical" ? "vertical" : undefined}>
      {Children.toArray(children)
        .filter(isValidElement)
        .map((child, index) => cloneElement(child as ReactElement<{ index: number; activeStep: number }>, { index, activeStep }))}
    </ol>
  );
}

export function Step({ index = 0, activeStep = 0, className, ...rest }: ComponentPropsWithoutRef<"li"> & { index?: number; activeStep?: number }) {
  const active = index === activeStep;
  const completed = index < activeStep;
  return (
    <StepContext.Provider value={{ active, completed }}>
      <li {...rest} className={cx("ui-step", className)} aria-current={active ? "step" : undefined} data-state={completed ? "completed" : undefined} />
    </StepContext.Provider>
  );
}

export function StepLabel(props: ComponentPropsWithoutRef<"span">) {
  const { completed } = useContext(StepContext);
  return (
    <>
      {completed ? <span className="sr-only">Completed: </span> : null}
      <span {...props} />
    </>
  );
}

export function StepContent(props: ComponentPropsWithoutRef<"div">) {
  return useContext(StepContext).active ? <div {...props} /> : null;
}

/* -------------------------------------------------------------------- lists */

export function List({ className, ...rest }: ComponentPropsWithoutRef<"ul">) {
  return <ul {...rest} className={cx("ui-list", className)} />;
}

export function ListSubheader({ className, ...rest }: ComponentPropsWithoutRef<"li">) {
  return <li {...rest} className={cx("px-3 py-1.5 text-xs font-semibold uppercase tracking-wide opacity-60", className)} />;
}

export interface ListItemProps extends ComponentPropsWithoutRef<"li"> {
  secondaryAction?: ReactNode;
}

export function ListItem({ secondaryAction, className, children, ...rest }: ListItemProps) {
  /* ui-list-item goes on the li for static rows; a ListItemButton child owns it */
  const hasButton = Children.toArray(children).some((child) => isValidElement(child) && child.type === ListItemButton);
  return (
    <li {...rest} className={cx(!hasButton && "ui-list-item", hasButton && "p-0", className)}>
      {children}
      {secondaryAction}
    </li>
  );
}

export interface ListItemButtonProps extends ComponentPropsWithoutRef<"button"> {
  selected?: boolean;
  href?: string;
}

export function ListItemButton({ selected, href, className, ...rest }: ListItemButtonProps) {
  if (href) {
    return <a {...(rest as ComponentPropsWithoutRef<"a">)} href={href} className={cx("ui-list-item", selected && "ui-active", className)} aria-current={selected ? "page" : undefined} />;
  }
  return <button type="button" {...rest} className={cx("ui-list-item w-full text-start", selected && "ui-active", className)} />;
}

export function ListItemIcon({ className, ...rest }: ComponentPropsWithoutRef<"span">) {
  return <span {...rest} aria-hidden="true" className={cx("inline-flex min-w-9 shrink-0 opacity-70", className)} />;
}

export interface ListItemTextProps extends ComponentPropsWithoutRef<"span"> {
  primary?: ReactNode;
  secondary?: ReactNode;
}

export function ListItemText({ primary, secondary, className, children, ...rest }: ListItemTextProps) {
  return (
    <span {...rest} className={cx("flex-1", className)}>
      {primary}
      {children}
      {secondary ? <span className="block text-sm opacity-70">{secondary}</span> : null}
    </span>
  );
}

/* ---------------------------------------------------------------- timeline */

export interface TimelineProps extends ComponentPropsWithoutRef<"ol"> {
  position?: "left" | "right" | "alternate";
}

export function Timeline({ position, className, ...rest }: TimelineProps) {
  return <ol {...rest} className={cx("ui-timeline", className)} data-layout={position === "alternate" ? "alternate" : undefined} />;
}

export function TimelineItem({ className, ...rest }: ComponentPropsWithoutRef<"li">) {
  return <li {...rest} className={cx("ui-timeline-item", className)} />;
}

/* The skin draws the dot and connector; dot/connector children are accepted
   for MUI API compatibility and not rendered. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function TimelineSeparator({ children: _ignored, className, ...rest }: ComponentPropsWithoutRef<"span">) {
  return <span {...rest} aria-hidden="true" className={cx("ui-timeline-marker", className)} />;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function TimelineDot({ color: _ignored, ...rest }: ComponentPropsWithoutRef<"span"> & { color?: string }) {
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function TimelineConnector(_props: ComponentPropsWithoutRef<"span">) {
  return null;
}

export function TimelineContent({ className, ...rest }: ComponentPropsWithoutRef<"div">) {
  return <div {...rest} className={cx("ui-timeline-content", className)} />;
}

export function TimelineTime({ className, ...rest }: ComponentPropsWithoutRef<"time">) {
  return <time {...rest} className={cx("ui-timeline-time", className)} />;
}

export function TimelineTitle({ className, ...rest }: ComponentPropsWithoutRef<"p">) {
  return <p {...rest} className={cx("ui-timeline-title", className)} />;
}

export function TimelineBody({ className, ...rest }: ComponentPropsWithoutRef<"p">) {
  return <p {...rest} className={cx("ui-timeline-body", className)} />;
}

/* ---------------------------------------------------------------- tree view */

/* The rows a keyboard user can reach: every tree item outside a collapsed branch. */
function visibleTreeItems(tree: HTMLElement): HTMLElement[] {
  return [...tree.querySelectorAll<HTMLElement>(".ui-tree-item")].filter((item) => {
    const own = item.tagName === "SUMMARY" ? item.parentElement : null;
    for (let branch = item.parentElement?.closest("details"); branch; branch = branch.parentElement?.closest("details")) {
      if (branch !== own && !branch.open) return false;
    }
    return true;
  });
}

/** Arrow keys move between rows, Home/End jump, Left/Right close and open a branch. */
export function SimpleTreeView({ className, onKeyDown, ...rest }: ComponentPropsWithoutRef<"ul">) {
  return (
    <ul
      {...rest}
      role="tree"
      className={cx("ui-tree", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const items = visibleTreeItems(event.currentTarget);
        const index = items.indexOf(document.activeElement as HTMLElement);
        if (index < 0) return;
        const branch = items[index].tagName === "SUMMARY" ? (items[index].parentElement as HTMLDetailsElement) : null;
        let target: HTMLElement | undefined;
        if (event.key === "ArrowDown") target = items[index + 1];
        else if (event.key === "ArrowUp") target = items[index - 1];
        else if (event.key === "Home") target = items[0];
        else if (event.key === "End") target = items[items.length - 1];
        else if (event.key === "ArrowRight" && branch && !branch.open) branch.open = true;
        else if (event.key === "ArrowLeft" && branch?.open) branch.open = false;
        else return;
        event.preventDefault();
        target?.focus();
      }}
    />
  );
}

export interface TreeItemProps extends ComponentPropsWithoutRef<"li"> {
  itemId: string;
  label: ReactNode;
  defaultExpanded?: boolean;
  selected?: boolean;
  disabled?: boolean;
}

export function TreeItem({ itemId, label, defaultExpanded, selected, disabled, className, children, ...rest }: TreeItemProps) {
  const [expanded, setExpanded] = useState(Boolean(defaultExpanded));
  if (!children) {
    return (
      <li role="none" data-item-id={itemId} {...rest}>
        <button
          type="button"
          role="treeitem"
          aria-selected={selected || undefined}
          aria-disabled={disabled || undefined}
          className={cx("ui-tree-item", selected && "ui-active", disabled && "ui-disabled", className)}
        >
          {label}
        </button>
      </li>
    );
  }
  return (
    <li role="treeitem" data-item-id={itemId} aria-expanded={expanded} aria-selected={selected || undefined} aria-disabled={disabled || undefined} {...rest}>
      <details open={expanded} onToggle={(event) => setExpanded(event.currentTarget.open)}>
        <summary className={cx("ui-tree-item", selected && "ui-active", disabled && "ui-disabled", className)}>{label}</summary>
        <ul className="ui-tree-group" role="group">
          {children}
        </ul>
      </details>
    </li>
  );
}

/* ----------------------------------------------------------------- collapse */

export function Collapse({ in: open, className, ...rest }: ComponentPropsWithoutRef<"div"> & { in?: boolean }) {
  return <div {...rest} hidden={!open} className={cx("overflow-hidden", className)} />;
}
