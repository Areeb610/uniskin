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
