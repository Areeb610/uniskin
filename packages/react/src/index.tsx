"use client";

import {
  Children,
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type SyntheticEvent,
} from "react";
import { useRadioGroup } from "./overlays.js";
import { cx, mergeRefs } from "./shared.js";

export * from "./layout.js";
export * from "./forms.js";
export * from "./structure.js";
export { Avatar, InputAdornment, Menu, Paper, Popover, Popover as Popper, RadioGroup, Tooltip } from "./overlays.js";
export type { MenuProps, PopoverProps, RadioGroupProps, TooltipProps } from "./overlays.js";

export type Color = "primary" | "secondary" | "success" | "warning" | "error" | "info" | "default" | "inherit";
export type Size = "small" | "medium" | "large";
export type Variant = "contained" | "outlined" | "text" | "tonal";

/* Uniskin has no "info" intent; it uses primary. */
const COLOR: Record<Color, string> = {
  primary: "ui-primary",
  info: "ui-primary",
  secondary: "ui-secondary",
  success: "ui-success",
  warning: "ui-warning",
  error: "ui-danger",
  default: "",
  inherit: "",
};
const SIZE: Record<Size, string> = { small: "ui-sm", medium: "", large: "ui-lg" };
const STYLE: Record<Variant, string> = { contained: "", outlined: "ui-outline", text: "ui-ghost", tonal: "ui-soft" };

/* ------------------------------------------------------------------ actions */

export interface ButtonProps extends Omit<ComponentProps<"button">, "color" | "ref"> {
  variant?: Variant;
  color?: Color;
  size?: Size;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  /** renders a link */
  href?: string;
}

interface ButtonGroupSettings {
  variant?: Variant;
  color?: Color;
  size?: Size;
  disabled?: boolean;
}
const ButtonGroupContext = createContext<ButtonGroupSettings | null>(null);

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
  variant: variantProp,
  color: colorProp,
  size: sizeProp,
  startIcon,
  endIcon,
  loading,
  fullWidth,
  href,
  className,
  children,
  disabled: disabledProp,
  type = "button",
  ...rest
},
  ref,
) {
  const group = useContext(ButtonGroupContext);
  const variant = variantProp ?? group?.variant ?? "text";
  const color = colorProp ?? group?.color ?? "primary";
  const size = sizeProp ?? group?.size ?? "medium";
  const disabled = disabledProp ?? group?.disabled;
  const classes = cx("ui-button", STYLE[variant], COLOR[color], SIZE[size], loading && "ui-loading", fullWidth && "w-full", className);
  const content = (
    <>
      {startIcon}
      {children}
      {endIcon}
    </>
  );
  if (href && !disabled) {
    return (
      <a {...(rest as ComponentProps<"a">)} ref={ref as unknown as ComponentProps<"a">["ref"]} className={classes} href={href}>
        {content}
      </a>
    );
  }
  return (
    <button {...rest} ref={ref} className={classes} type={type} disabled={disabled || loading} aria-busy={loading || undefined}>
      {content}
    </button>
  );
});

export const IconButton = forwardRef<HTMLButtonElement, ButtonProps>(function IconButton({ color = "default", variant = "text", ...rest }, ref) {
  return <Button {...rest} ref={ref} color={color} variant={variant} />;
});

export interface ButtonGroupProps extends ComponentProps<"div"> {
  variant?: Variant;
  color?: Color;
  size?: Size;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
}

/** Joined buttons; `variant`, `color`, `size` and `disabled` pass to children. */
export function ButtonGroup({ variant, color, size, disabled, orientation, className, children, ...rest }: ButtonGroupProps) {
  return (
    <ButtonGroupContext.Provider value={{ variant, color, size, disabled }}>
      <div
        {...rest}
        role="group"
        data-orientation={orientation === "vertical" ? "vertical" : undefined}
        className={cx("ui-button-group", className)}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
}

const FAB_SIZE = { small: "2.5rem", medium: "3rem", large: "3.5rem" };

/** Floating action button: a round `ui-button` sized for a single icon. */
export const Fab = forwardRef<HTMLButtonElement, ButtonProps>(function Fab(
  { color = "primary", size = "medium", className, style, children, ...rest },
  ref,
) {
  return (
    <button
      type="button"
      {...rest}
      ref={ref}
      className={cx("ui-button", COLOR[color], "rounded-full p-0", className)}
      style={{ width: FAB_SIZE[size], height: FAB_SIZE[size], minWidth: 0, ...style }}
    >
      {children}
    </button>
  );
});

export function Link({ className, ...rest }: ComponentProps<"a">) {
  return <a {...rest} className={cx("ui-link", className)} />;
}

/* ----------------------------------------------------------------- surfaces */

export function Card({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-card", className)} />;
}

export interface CardHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode;
  subheader?: ReactNode;
  action?: ReactNode;
}

export function CardHeader({ title, subheader, action, className, children, ...rest }: CardHeaderProps) {
  return (
    <div {...rest} className={cx("ui-card-header", "flex items-center justify-between gap-4", className)}>
      <div>
        {title}
        {subheader ? <div className="text-sm font-normal opacity-70">{subheader}</div> : null}
        {children}
      </div>
      {action}
    </div>
  );
}

export function CardContent({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-card-body", className)} />;
}

export function CardActions({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-card-footer", "flex gap-2", className)} />;
}

export function Divider({ className, ...rest }: ComponentProps<"hr">) {
  return <hr {...rest} className={cx("ui-separator", className)} />;
}

/* ----------------------------------------------------------------- feedback */

export interface AlertProps extends Omit<ComponentProps<"div">, "color"> {
  severity?: "success" | "info" | "warning" | "error";
  variant?: "standard" | "filled" | "outlined";
  action?: ReactNode;
  onClose?: () => void;
}

export function Alert({ severity = "success", variant = "standard", action, onClose, className, children, ...rest }: AlertProps) {
  const style = variant === "standard" ? "ui-soft" : variant === "outlined" ? "ui-outline" : "";
  return (
    <div role="alert" {...rest} className={cx("ui-alert", COLOR[severity], style, "flex items-center justify-between gap-3", className)}>
      <div>{children}</div>
      {action}
      {onClose ? (
        <button type="button" className="ui-button ui-ghost ui-sm" aria-label="Close" onClick={onClose}>
          ×
        </button>
      ) : null}
    </div>
  );
}

export interface ChipProps extends Omit<ComponentProps<"span">, "color"> {
  label: ReactNode;
  color?: Color;
  variant?: "filled" | "outlined" | "tonal";
  size?: "small" | "medium";
  icon?: ReactNode;
  onDelete?: () => void;
}

export function Chip({ label, color = "default", variant = "filled", size = "medium", icon, onDelete, className, ...rest }: ChipProps) {
  const style = variant === "outlined" ? "ui-outline" : variant === "tonal" || color === "default" ? "ui-soft" : "";
  return (
    <span {...rest} className={cx("ui-tag", COLOR[color], style, size === "small" && "ui-sm", className)}>
      {icon}
      {label}
      {onDelete ? (
        <button type="button" className="ui-tag-remove" aria-label={`Remove ${typeof label === "string" ? label : "chip"}`} onClick={onDelete}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" /></svg>
        </button>
      ) : null}
    </span>
  );
}

export function CircularProgress({ color = "primary", size, className, style, ...rest }: Omit<ComponentProps<"span">, "color"> & { color?: Color; size?: number }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      {...rest}
      className={cx("ui-spinner", COLOR[color], className)}
      style={size ? { width: size, height: size, ...style } : style}
    />
  );
}

export function LinearProgress({ color = "primary", value, variant = "indeterminate", className, ...rest }: Omit<ComponentProps<"progress">, "color" | "value"> & { color?: Color; value?: number; variant?: "determinate" | "indeterminate" }) {
  return (
    <progress
      aria-label="Loading"
      {...rest}
      className={cx("ui-progress", COLOR[color], className)}
      max={100}
      value={variant === "determinate" ? value : undefined}
    />
  );
}

export function Skeleton({ variant = "text", width, height, className, style, ...rest }: Omit<ComponentProps<"span">, "color"> & { variant?: "text" | "circular" | "rectangular" | "rounded"; width?: number | string; height?: number | string }) {
  const base = variant === "circular" ? "ui-skeleton-circle" : variant === "text" ? "ui-skeleton-text" : "ui-skeleton";
  return <span aria-hidden="true" {...rest} className={cx(base, "block", className)} style={{ width, height, ...style }} />;
}

/* --------------------------------------------------------------- snackbar */

export interface SnackbarProps extends Omit<ComponentProps<"div">, "onClose"> {
  open: boolean;
  message?: ReactNode;
  action?: ReactNode;
  severity?: "success" | "info" | "warning" | "error";
  autoHideDuration?: number;
  onClose?: (event: SyntheticEvent | Event | null, reason: "timeout" | "clickaway") => void;
  anchorOrigin?: { vertical?: "top" | "bottom"; horizontal?: "left" | "center" | "right" };
}

export function Snackbar({
  open,
  message,
  action,
  severity,
  autoHideDuration,
  onClose,
  anchorOrigin = { vertical: "bottom", horizontal: "left" },
  className,
  children,
  ...rest
}: SnackbarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const horizontal = anchorOrigin.horizontal === "right" ? "end" : anchorOrigin.horizontal === "center" ? "center" : "start";

  useEffect(() => {
    if (!open || !autoHideDuration || paused) return;
    const timer = setTimeout(() => onClose?.(null, "timeout"), autoHideDuration);
    return () => clearTimeout(timer);
  }, [open, autoHideDuration, paused, onClose]);

  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose?.(event, "clickaway");
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, onClose]);

  /* The live region wrapper stays mounted so inserting the toast announces. */
  return (
    <div className="ui-toast-region" role="region" aria-label="Notifications" data-placement={`${anchorOrigin.vertical ?? "bottom"}-${horizontal}`}>
      <div role={severity === "error" ? "alert" : "status"}>
        {open ? (
          <div
            {...rest}
            ref={ref}
            className={cx("ui-toast", severity && COLOR[severity], className)}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {message}
            {children}
            {action}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- badge */

export interface BadgeProps extends Omit<ComponentProps<"span">, "color"> {
  badgeContent?: ReactNode;
  color?: Color;
  variant?: "standard" | "dot";
  invisible?: boolean;
  anchorOrigin?: { vertical?: "top" | "bottom"; horizontal?: "left" | "right" };
}

/** A badge dot or count anchored on its child (avatar, icon button…). */
export function Badge({
  badgeContent,
  color = "primary",
  variant = "standard",
  invisible,
  anchorOrigin = { vertical: "top", horizontal: "right" },
  className,
  children,
  ...rest
}: BadgeProps) {
  const show = !invisible && (variant === "dot" || (badgeContent !== undefined && badgeContent !== null));
  const edge = `${anchorOrigin.vertical === "top" ? "top-0 -translate-y-1/2" : "bottom-0 translate-y-1/2"} ${anchorOrigin.horizontal === "right" ? "right-0 translate-x-1/2" : "left-0 -translate-x-1/2"}`;
  return (
    <span {...rest} className={cx("relative inline-flex", className)}>
      {children}
      {show ? (
        <span className={cx("ui-badge", COLOR[color], "absolute", edge)} aria-hidden={variant === "dot" || undefined}>
          {variant === "dot" ? null : badgeContent}
        </span>
      ) : null}
    </span>
  );
}

/* ------------------------------------------------------------------- inputs */

export interface TextFieldProps extends Omit<ComponentProps<"input">, "size" | "color" | "onChange" | "ref"> {
  label?: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
  multiline?: boolean;
  rows?: number;
  /** renders a <select>; pass <option> children */
  select?: boolean;
  size?: "small" | "medium";
  fullWidth?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  InputProps?: { startAdornment?: ReactNode; endAdornment?: ReactNode; readOnly?: boolean };
  inputProps?: Record<string, unknown>;
  /** same target as `ref`: the input, textarea or select */
  inputRef?: Ref<HTMLInputElement>;
  onChange?: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
  label,
  helperText,
  error,
  multiline,
  rows,
  select,
  size = "medium",
  fullWidth,
  startAdornment: start,
  endAdornment: end,
  InputProps,
  inputProps,
  inputRef,
  className,
  children,
  id,
  ...rest
  },
  ref,
) {
  const startAdornment = start ?? InputProps?.startAdornment;
  const endAdornment = end ?? InputProps?.endAdornment;
  const generated = useId();
  const inputId = id ?? generated;
  const shared = {
    ...rest,
    ...inputProps,
    ref: mergeRefs(ref, inputRef),
    readOnly: rest.readOnly ?? InputProps?.readOnly,
    id: inputId,
    "aria-invalid": error || undefined,
    "aria-describedby": helperText ? `${inputId}-help` : undefined,
  };
  const sizeClass = size === "small" ? "ui-sm" : "";
  const control = select ? (
    <select {...(shared as ComponentProps<"select">)} className={cx("ui-select", sizeClass)}>
      {children}
    </select>
  ) : multiline ? (
    <textarea {...(shared as ComponentProps<"textarea">)} rows={rows} className={cx("ui-textarea", sizeClass)} />
  ) : (
    <input {...shared} className={cx("ui-input", sizeClass)} />
  );
  return (
    <div className={cx("ui-field", fullWidth && "w-full", className)}>
      {label ? (
        <label className="ui-field-label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      {startAdornment || endAdornment ? (
        <div className={cx("ui-input-group", sizeClass)}>
          {startAdornment ? <span className="ui-input-addon">{startAdornment}</span> : null}
          {control}
          {endAdornment ? <span className="ui-input-addon">{endAdornment}</span> : null}
        </div>
      ) : (
        control
      )}
      {helperText ? (
        <p className={error ? "ui-field-error" : "ui-field-hint"} id={`${inputId}-help`}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

export interface ToggleProps extends Omit<ComponentProps<"input">, "size" | "color" | "onChange" | "type" | "ref"> {
  color?: Color;
  size?: "small" | "medium";
  onChange?: (event: ChangeEvent<HTMLInputElement>, checked: boolean) => void;
}

function toggle(base: string, type: "checkbox" | "radio", role: "switch" | undefined) {
  return forwardRef<HTMLInputElement, ToggleProps>(function Toggle(
    { color = "primary", size = "medium", className, onChange, checked, name, value, ...rest },
    ref,
  ) {
    const radios = useRadioGroup();
    const group = type === "radio" ? radios : null;
    return (
      <input
        {...rest}
        ref={ref}
        type={type}
        role={role}
        name={name ?? group?.name}
        value={value}
        checked={checked ?? (group ? group.value === value : undefined)}
        className={cx(base, COLOR[color], size === "small" && "ui-sm", className)}
        onChange={(event) => {
          onChange?.(event, event.target.checked);
          group?.onChange?.(event, event.target.value);
        }}
      />
    );
  });
}

export const Checkbox = toggle("ui-checkbox", "checkbox", undefined);
export const Radio = toggle("ui-radio", "radio", undefined);
export const Switch = toggle("ui-switch", "checkbox", "switch");

export function FormControlLabel({ control, label, className }: { control: ReactNode; label: ReactNode; className?: string }) {
  return (
    <label className={cx("inline-flex cursor-pointer items-center gap-2", className)}>
      {control}
      <span>{label}</span>
    </label>
  );
}

/* ----------------------------------------------------------------- overlays */

export interface DialogProps extends Omit<ComponentProps<"dialog">, "open" | "onClose"> {
  open: boolean;
  onClose?: (event: SyntheticEvent, reason: "escapeKeyDown" | "backdropClick") => void;
  maxWidth?: "xs" | "sm" | "md" | "lg";
}

const WIDTH = { xs: "24rem", sm: "32rem", md: "48rem", lg: "64rem" };

function Modal({ open, onClose, maxWidth, placement, children, className, ...rest }: DialogProps & { placement?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      {...rest}
      ref={ref}
      className={cx("ui-modal", className)}
      data-placement={placement}
      onCancel={(event) => {
        event.preventDefault(); // the parent owns `open`
        onClose?.(event, "escapeKeyDown");
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose?.(event, "backdropClick");
      }}
    >
      <div className="ui-modal-box" style={maxWidth ? ({ "--ui-modal-w": WIDTH[maxWidth] } as object) : undefined}>
        {children}
      </div>
    </dialog>
  );
}

export function Dialog(props: DialogProps) {
  return <Modal {...props} />;
}

export function Drawer({ anchor = "left", ...props }: DialogProps & { anchor?: "left" | "right" | "top" | "bottom" }) {
  const placement = anchor === "left" ? "start" : anchor === "right" ? "end" : anchor;
  return <Modal {...props} placement={placement} />;
}

export function DialogTitle({ className, ...rest }: ComponentProps<"h2">) {
  return <h2 {...rest} className={cx("m-0 mb-3 text-lg font-semibold", className)} />;
}

export function DialogContent({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("mb-4", className)} />;
}

export function DialogActions({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("flex justify-end gap-2", className)} />;
}

/* --------------------------------------------------------------- navigation */

type TabsValue = string | number;
const TabsContext = createContext<{ value: TabsValue; select: (event: SyntheticEvent, value: TabsValue) => void } | null>(null);

export interface TabsProps extends Omit<ComponentProps<"div">, "onChange"> {
  value: TabsValue;
  onChange: (event: SyntheticEvent, value: TabsValue) => void;
}

export function Tabs({ value, onChange, className, children, ...rest }: TabsProps) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const tabs = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')];
    const current = tabs.indexOf(event.target as HTMLButtonElement);
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = forward === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
    const next = { [forward]: (current + 1) % tabs.length, [back]: (current - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
    if (current === -1 || next === undefined) return;
    event.preventDefault();
    tabs[next]?.focus();
    tabs[next]?.click();
  }
  return (
    <TabsContext.Provider value={{ value, select: onChange }}>
      <div {...rest} role="tablist" className={cx("ui-tabs", className)} onKeyDown={onKeyDown}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export function Tab({ value, label, className, ...rest }: Omit<ComponentProps<"button">, "value"> & { value: TabsValue; label: ReactNode }) {
  const tabs = useContext(TabsContext);
  const selected = tabs?.value === value;
  return (
    <button
      {...rest}
      type="button"
      role="tab"
      className={cx("ui-tab", className)}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={(event) => tabs?.select(event, value)}
    >
      {label}
    </button>
  );
}

export interface AppBarProps extends Omit<ComponentProps<"header">, "color"> {
  color?: Color;
  position?: "static" | "fixed" | "sticky";
}

/** Page navigation header; pair with `Toolbar` and the navbar parts below. */
export function AppBar({ color = "default", position = "static", className, ...rest }: AppBarProps) {
  const pin = position === "fixed" ? "fixed top-0 inset-x-0 z-40" : position === "sticky" ? "sticky top-0 z-40" : "";
  return <header {...rest} className={cx("ui-navbar", COLOR[color], pin, className)} />;
}

export function Toolbar({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-navbar-inner", className)} />;
}

export function NavbarBrand({ className, ...rest }: ComponentProps<"a">) {
  return <a {...rest} className={cx("ui-navbar-brand", className)} />;
}

export function NavbarNav({ className, ...rest }: ComponentProps<"ul">) {
  return <ul {...rest} className={cx("ui-navbar-nav", className)} />;
}

export function NavbarLink({ className, ...rest }: ComponentProps<"a">) {
  return <a {...rest} className={cx("ui-navbar-link", className)} />;
}

export function NavbarActions({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-navbar-actions", className)} />;
}

/* -------------------------------------------------------------- breadcrumbs */

export function Breadcrumbs({ className, children, ...rest }: ComponentProps<"nav">) {
  return (
    <nav {...rest} aria-label={rest["aria-label"] ?? "breadcrumb"}>
      <ol className={cx("ui-breadcrumb", className)}>
        {Children.map(children, (child) => (
          <li>{child}</li>
        ))}
      </ol>
    </nav>
  );
}

/* -------------------------------------------------------------- pagination */

export interface PaginationProps extends Omit<ComponentProps<"nav">, "onChange"> {
  count?: number;
  page?: number;
  defaultPage?: number;
  onChange?: (event: SyntheticEvent, page: number) => void;
  siblingCount?: number;
  boundaryCount?: number;
  showFirstButton?: boolean;
  showLastButton?: boolean;
  hidePrevButton?: boolean;
  hideNextButton?: boolean;
  disabled?: boolean;
  color?: Color;
  size?: Size;
}

function pageItems(page: number, count: number, siblings: number, boundaries: number): (number | "...")[] {
  const wanted = new Set<number>();
  for (let n = 1; n <= Math.min(boundaries, count); n++) wanted.add(n);
  for (let n = Math.max(page - siblings, 1); n <= Math.min(page + siblings, count); n++) wanted.add(n);
  for (let n = Math.max(count - boundaries + 1, 1); n <= count; n++) wanted.add(n);
  const sorted = [...wanted].sort((a, b) => a - b);
  const items: (number | "...")[] = [];
  let previous = 0;
  for (const n of sorted) {
    if (previous && n - previous > 1) items.push("...");
    items.push(n);
    previous = n;
  }
  return items;
}

export function Pagination({
  count = 1,
  page,
  defaultPage = 1,
  onChange,
  siblingCount = 1,
  boundaryCount = 1,
  showFirstButton,
  showLastButton,
  hidePrevButton,
  hideNextButton,
  disabled,
  color,
  size = "medium",
  className,
  ...rest
}: PaginationProps) {
  const [own, setOwn] = useState(defaultPage);
  const current = Math.min(Math.max(page ?? own, 1), count);
  const go = (event: SyntheticEvent, next: number) => {
    if (page === undefined) setOwn(next);
    onChange?.(event, next);
  };
  const item = (label: ReactNode, next: number, extra: Record<string, unknown> = {}, key?: string) => (
    <li key={key ?? String(next) + String(label)}>
      <button
        type="button"
        className="ui-pagination-item"
        disabled={disabled || next < 1 || next > count}
        onClick={(event) => go(event, next)}
        {...extra}
      >
        {label}
      </button>
    </li>
  );
  return (
    <nav {...rest} aria-label={rest["aria-label"] ?? "pagination"}>
      <ul className={cx("ui-pagination", color && COLOR[color], SIZE[size], className)}>
        {showFirstButton ? item("«", 1, { "aria-label": "First page" }, "first") : null}
        {hidePrevButton ? null : item("‹ Previous", current - 1, { "aria-label": "Previous page" }, "prev")}
        {pageItems(current, count, siblingCount, boundaryCount).map((entry, index) =>
          entry === "..." ? (
            <li key={`gap-${index}`}>
              <span className="ui-pagination-item ui-disabled" aria-hidden="true">…</span>
            </li>
          ) : (
            <li key={entry}>
              <button
                type="button"
                className="ui-pagination-item"
                aria-current={entry === current ? "page" : undefined}
                aria-label={`Page ${entry}`}
                disabled={disabled}
                onClick={(event) => go(event, entry)}
              >
                {entry}
              </button>
            </li>
          ),
        )}
        {hideNextButton ? null : item("Next ›", current + 1, { "aria-label": "Next page" }, "next")}
        {showLastButton ? item("»", count, { "aria-label": "Last page" }, "last") : null}
      </ul>
    </nav>
  );
}

/* -------------------------------------------------------------------- table */

export function TableContainer({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-table-wrap", className)} />;
}
export function Table({ className, size, ...rest }: ComponentProps<"table"> & { size?: "small" | "medium" }) {
  return <table {...rest} className={cx("ui-table", size === "small" && "ui-sm", className)} />;
}
export function TableHead(props: ComponentProps<"thead">) {
  return <thead {...props} />;
}
export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody {...props} />;
}
export function TableRow(props: ComponentProps<"tr">) {
  return <tr {...props} />;
}
export function TableCell({ header, ...rest }: ComponentProps<"td"> & { header?: boolean }) {
  return header ? <th {...rest} /> : <td {...rest} />;
}
