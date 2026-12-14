"use client";

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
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
export { Avatar, InputAdornment, Paper, Popover, Popover as Popper, RadioGroup, Tooltip } from "./overlays.js";
export type { PopoverProps, RadioGroupProps, TooltipProps } from "./overlays.js";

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

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
  variant = "text",
  color = "primary",
  size = "medium",
  startIcon,
  endIcon,
  loading,
  fullWidth,
  href,
  className,
  children,
  disabled,
  type = "button",
  ...rest
},
  ref,
) {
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
    <span {...rest} className={cx("ui-badge", COLOR[color], style, size === "small" && "ui-sm", className)}>
      {icon}
      {label}
      {onDelete ? (
        <button type="button" className="cursor-pointer" aria-label="Remove" onClick={onDelete}>
          ×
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
