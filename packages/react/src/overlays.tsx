"use client";

import {
  cloneElement,
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx, mergeRefs } from "./shared.js";

/* ------------------------------------------------------------ paper, avatar */

export const Paper = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div"> & { variant?: "elevation" | "outlined" }>(
  function Paper({ variant = "elevation", className, ...rest }, ref) {
    return <div {...rest} ref={ref} className={cx("ui-card", variant === "outlined" && "ui-outline", className)} />;
  },
);

export const Avatar = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<"span"> & { src?: string; alt?: string }>(
  function Avatar({ src, alt, className, children, ...rest }, ref) {
    return (
      <span {...rest} ref={ref} className={cx("ui-avatar", className)} {...(!src && alt ? { role: "img", "aria-label": alt } : {})}>
        {src ? <img src={src} alt={alt ?? ""} /> : children}
      </span>
    );
  },
);

/* -------------------------------------------------------------- input extras */

export function InputAdornment({ children, className }: { position?: "start" | "end"; children?: ReactNode; className?: string }) {
  return <span className={cx("inline-flex items-center", className)}>{children}</span>;
}

export const RadioGroupContext = createContext<{
  name: string;
  value: string | undefined;
  onChange?: (event: ChangeEvent<HTMLInputElement>, value: string) => void;
} | null>(null);

export interface RadioGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>, value: string) => void;
  row?: boolean;
}

export function RadioGroup({ name, value, defaultValue, onChange, row, className, ...rest }: RadioGroupProps) {
  const generated = useId();
  const [own, setOwn] = useState(defaultValue);
  return (
    <RadioGroupContext.Provider
      value={{
        name: name ?? generated,
        value: value ?? own,
        onChange: (event, next) => {
          setOwn(next);
          onChange?.(event, next);
        },
      }}
    >
      <div role="radiogroup" {...rest} className={cx("flex gap-3", row ? "flex-row flex-wrap" : "flex-col", className)} />
    </RadioGroupContext.Provider>
  );
}

export function useRadioGroup() {
  return useContext(RadioGroupContext);
}

/* ------------------------------------------------------------------ tooltip */

const SIDE = { top: "top", bottom: "bottom", left: "start", right: "end" } as const;

export interface TooltipProps {
  title: ReactNode;
  placement?: keyof typeof SIDE;
  children: ReactElement<Record<string, unknown>>;
}

export function Tooltip({ title, placement = "bottom", children }: TooltipProps) {
  const id = useId();
  if (title === undefined || title === null || title === "") return children;
  /* like MUI: a text title names an icon-only child */
  const names = typeof title === "string" && !children.props["aria-label"] && typeof children.props.children !== "string";
  return (
    <span className="ui-tooltip-anchor">
      {cloneElement(children, names ? { "aria-label": title } : { "aria-describedby": id })}
      <span className="ui-tooltip" role="tooltip" id={id} data-placement={SIDE[placement]}>
        {title}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ popover */

type Origin = { vertical?: "top" | "bottom"; horizontal?: "left" | "center" | "right" };

export interface PopoverProps extends Omit<ComponentPropsWithoutRef<"div">, "onClose"> {
  open: boolean;
  anchorEl: Element | null;
  onClose?: (event: Event, reason: "backdropClick" | "escapeKeyDown") => void;
  anchorOrigin?: Origin;
  transformOrigin?: Origin;
}

const SHIFT = { left: "0%", center: "-50%", right: "-100%" };

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  {
  open,
  anchorEl,
  onClose,
  anchorOrigin = { vertical: "bottom", horizontal: "left" },
  transformOrigin = { vertical: "top", horizontal: "left" },
  className,
  style,
  ...rest
  },
  forwarded,
) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<CSSProperties>({});
  const vertical = anchorOrigin.vertical ?? "bottom";
  const horizontal = anchorOrigin.horizontal ?? "left";
  const fromBottom = transformOrigin.vertical === "bottom";
  const fromSide = transformOrigin.horizontal ?? "left";

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !open || !anchorEl) return;
    const place = () => {
      const box = anchorEl.getBoundingClientRect();
      const x = horizontal === "left" ? box.left : horizontal === "right" ? box.right : box.left + box.width / 2;
      const y = vertical === "top" ? box.top : box.bottom;
      setPosition({
        position: "fixed",
        inset: "auto",
        margin: 0,
        left: x,
        ...(fromBottom ? { bottom: window.innerHeight - y } : { top: y }),
        translate: `${SHIFT[fromSide]} 0`,
      });
    };
    place();
    if (element.showPopover && !element.matches(":popover-open")) element.showPopover();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, anchorEl, vertical, horizontal, fromBottom, fromSide]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!ref.current?.contains(target) && !anchorEl?.contains(target)) onClose?.(event, "backdropClick");
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose?.(event, "escapeKeyDown");
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, anchorEl, onClose]);

  if (!open) return null;
  return <div {...rest} ref={mergeRefs(ref, forwarded)} {...{ popover: "manual" }} className={cx("ui-popover", className)} style={{ ...position, ...style }} />;
});

/* --------------------------------------------------------------------- menu */

/** True inside `Menu`: `MenuItem` renders a menu item instead of an option. */
export const MenuContext = createContext(false);

export interface MenuProps extends Omit<ComponentPropsWithoutRef<"div">, "onClose"> {
  open: boolean;
  /** element the menu anchors to; a null anchor centres nothing and is ignored */
  anchorEl?: Element | null;
  onClose?: (event: Event, reason: "backdropClick" | "escapeKeyDown" | "tabKeyDown") => void;
}

export const Menu = forwardRef<HTMLDivElement, MenuProps>(function Menu(
  { open, anchorEl, onClose, className, style, children, ...rest },
  forwarded,
) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<CSSProperties>({});

  useLayoutEffect(() => {
    if (!open || !anchorEl) return;
    const place = () => {
      const box = anchorEl.getBoundingClientRect();
      setPosition({ position: "fixed", left: box.left, top: box.bottom + 4, minWidth: box.width, zIndex: 50 });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, anchorEl]);

  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled):not([aria-disabled="true"])')?.focus();
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!ref.current?.contains(target) && !anchorEl?.contains(target)) onClose?.(event, "backdropClick");
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, anchorEl, onClose]);

  /* The menu keyboard contract: arrows wrap, Home/End jump, Tab closes. */
  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled):not([aria-disabled="true"])') ?? [])];
    const current = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(current + step + items.length) % items.length]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      items[event.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose?.(event.nativeEvent, "escapeKeyDown");
      (anchorEl as HTMLElement | null)?.focus?.();
    } else if (event.key === "Tab") {
      onClose?.(event.nativeEvent, "tabKeyDown");
    }
  }

  if (!open) return null;
  return (
    <MenuContext.Provider value={true}>
      <div
        {...rest}
        ref={mergeRefs(ref, forwarded)}
        role="menu"
        className={cx("ui-menu", className)}
        style={{ ...position, ...style }}
        onKeyDown={onKeyDown}
      >
        {children}
      </div>
    </MenuContext.Provider>
  );
});
