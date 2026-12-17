"use client";

import {
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useId,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { MenuContext } from "./overlays.js";
import { cx } from "./shared.js";

type Color = "primary" | "secondary" | "success" | "warning" | "error" | "info" | "default" | "inherit";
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

/* ------------------------------------------------- MUI-style Select family */

export function FormControl({ className, fullWidth, error, ...rest }: ComponentPropsWithoutRef<"div"> & { fullWidth?: boolean; error?: boolean }) {
  return <div {...rest} data-error={error || undefined} className={cx("ui-field", fullWidth && "w-full", className)} />;
}

export function InputLabel({ className, ...rest }: ComponentPropsWithoutRef<"label">) {
  return <label {...rest} className={cx("ui-field-label", className)} />;
}

export function FormHelperText({ className, error, ...rest }: ComponentPropsWithoutRef<"p"> & { error?: boolean }) {
  return <p {...rest} className={cx(error ? "ui-field-error" : "ui-field-hint", className)} />;
}

export interface SelectProps extends Omit<ComponentPropsWithoutRef<"select">, "size"> {
  /** accepted for MUI compatibility; give the `InputLabel` the same id */
  labelId?: string;
  /** accepted for MUI compatibility; the label is rendered by `InputLabel` */
  label?: string;
  size?: "small" | "medium";
  inputProps?: Record<string, unknown>;
}

/** A native select: `MenuItem` children become its options. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { labelId, label, size, inputProps, className, ...rest },
  ref,
) {
  return (
    <select
      {...rest}
      {...inputProps}
      ref={ref}
      aria-labelledby={labelId}
      aria-label={labelId ? undefined : label}
      className={cx("ui-select", size === "small" && "ui-sm", className)}
    />
  );
});

export function MenuItem({ className, children, ...rest }: ComponentPropsWithoutRef<"option">) {
  /* Inside `Menu` the same child is a menu item; in `Select`, an option. */
  if (useContext(MenuContext)) {
    return (
      <button type="button" role="menuitem" {...(rest as ComponentPropsWithoutRef<"button">)} className={cx("ui-menu-item", className)}>
        {children}
      </button>
    );
  }
  return (
    <option {...rest} className={className}>
      {children}
    </option>
  );
}

/* ------------------------------------------------------------ autocomplete */

export interface AutocompleteProps<T> {
  options: T[];
  value?: T | T[] | null;
  multiple?: boolean;
  /* T or T[] depending on `multiple`; MUI's own typing is conditional */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange?: (event: SyntheticEvent, value: any) => void;
  getOptionLabel?: (option: T) => string;
  isOptionEqualToValue?: (option: T, value: T) => boolean;
  /** tags shown while the field is not focused */
  limitTags?: number;
  disabled?: boolean;
  id?: string;
  label?: ReactNode;
  placeholder?: string;
  className?: string;
  /** only its `label`, `placeholder`, `helperText` and `error` are used */
  renderInput?: (params: Record<string, unknown>) => ReactNode;
}

const defaultLabel = (option: unknown) =>
  typeof option === "string" ? option : String((option as { label?: unknown })?.label ?? "");
/* MUI compares by reference; a matching `id` also counts, so server data works */
const defaultEqual = (a: unknown, b: unknown) => {
  const id = (x: unknown) => (x as { id?: unknown })?.id;
  return a === b || (id(a) !== undefined && id(a) === id(b));
};

export function Autocomplete<T>({
  options,
  value,
  multiple,
  onChange,
  getOptionLabel = defaultLabel,
  isOptionEqualToValue = defaultEqual,
  limitTags,
  disabled,
  id,
  label,
  placeholder,
  className,
  renderInput,
}: AutocompleteProps<T>) {
  const generated = useId();
  const inputId = id ?? generated;
  const listId = `${inputId}-list`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(-1); // nothing highlighted, as in MUI

  const rendered = renderInput?.({});
  const field = (isValidElement(rendered) ? rendered.props : {}) as {
    label?: ReactNode;
    placeholder?: string;
    helperText?: ReactNode;
    error?: boolean;
  };
  const selected: T[] = multiple ? ((value as T[] | undefined) ?? []) : value != null ? [value as T] : [];
  const isSelected = (option: T) => selected.some((item) => isOptionEqualToValue(option, item));
  const text = query ?? (!multiple && selected[0] !== undefined ? getOptionLabel(selected[0]) : "");
  const matches = options.filter((option) => getOptionLabel(option).toLowerCase().includes((query ?? "").toLowerCase()));
  const current = Math.min(active, matches.length - 1);
  const hidden = limitTags !== undefined && !open ? Math.max(selected.length - limitTags, 0) : 0;

  function pick(event: SyntheticEvent, option: T) {
    if (multiple) {
      onChange?.(event, isSelected(option) ? selected.filter((item) => !isOptionEqualToValue(option, item)) : [...selected, option]);
    } else {
      onChange?.(event, option);
      setOpen(false);
    }
    setQuery(null);
  }

  function clear(event: SyntheticEvent) {
    onChange?.(event, multiple ? [] : null);
    setQuery(null);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      const from = current < 0 && step < 0 ? 0 : current;
      setActive((from + step + matches.length) % Math.max(matches.length, 1));
    } else if (event.key === "Enter" && open && matches[current] !== undefined) {
      event.preventDefault();
      pick(event, matches[current]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault(); // close the list, not a surrounding dialog
      setOpen(false);
      setQuery(null);
      setActive(-1);
    } else if (event.key === "Backspace" && multiple && !text && selected.length) {
      onChange?.(event, selected.slice(0, -1));
    }
  }

  return (
    <div className={cx("ui-field", "relative", className)}>
      {(label ?? field.label) ? (
        <label className="ui-field-label" htmlFor={inputId}>
          {label ?? field.label}
        </label>
      ) : null}
      <div className="ui-combobox" aria-disabled={disabled || undefined} aria-invalid={field.error || undefined}>
        {multiple
          ? selected.slice(0, selected.length - hidden).map((item) => (
              <span key={getOptionLabel(item)} className="ui-tag ui-soft">
                {getOptionLabel(item)}
                {disabled ? null : (
                  <button
                    type="button"
                    className="ui-tag-remove"
                    aria-label={`Remove ${getOptionLabel(item)}`}
                    onClick={(event) => pick(event, item)}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                  </button>
                )}
              </span>
            ))
          : null}
        {hidden ? <span className="text-sm opacity-70">+{hidden}</span> : null}
        <input
          id={inputId}
          className="ui-combobox-input"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && current >= 0 ? `${listId}-${current}` : undefined}
          autoComplete="off"
          disabled={disabled}
          placeholder={selected.length ? undefined : (placeholder ?? field.placeholder)}
          value={text}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
            if (!multiple && !event.target.value) onChange?.(event, null);
          }}
          onClick={() => setOpen(true)}
          onBlur={() => {
            setActive(-1);
            setOpen(false);
            setQuery(null);
          }}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          className="ui-combobox-clear"
          aria-label="Clear"
          hidden={disabled || (!text && selected.length === 0)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={clear}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" /></svg>
        </button>
        <button
          type="button"
          className="ui-combobox-trigger"
          aria-label="Toggle options"
          aria-expanded={open}
          aria-controls={listId}
          disabled={disabled}
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 6l4 4 4-4" /></svg>
        </button>
        {open && !disabled ? (
          <div className="ui-combobox-list" onMouseDown={(event) => event.preventDefault()}>
            <div id={listId} role="listbox" aria-multiselectable={multiple || undefined} hidden={matches.length === 0}>
              {matches.map((option, index) => (
                <div
                  key={getOptionLabel(option)}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isSelected(option)}
                  className={cx("ui-combobox-option", index === current && "ui-active")}
                  onMouseEnter={() => setActive(index)}
                  onClick={(event) => pick(event, option)}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" visibility={isSelected(option) ? "visible" : "hidden"}><path d="M3 8.5l3 3 7-7" /></svg>
                  {getOptionLabel(option)}
                </div>
              ))}
            </div>
            {matches.length === 0 ? <p className="ui-combobox-empty">No options</p> : null}
          </div>
        ) : null}
      </div>
      {field.helperText ? <p className={field.error ? "ui-field-error" : "ui-field-hint"}>{field.helperText}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------- slider */

export interface SliderProps
  extends Omit<ComponentPropsWithoutRef<"input">, "type" | "value" | "defaultValue" | "onChange" | "color" | "size"> {
  value?: number;
  defaultValue?: number;
  onChange?: (event: ChangeEvent<HTMLInputElement>, value: number) => void;
  min?: number;
  max?: number;
  color?: Color;
  size?: "small" | "medium";
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { value, defaultValue, onChange, min = 0, max = 100, color = "primary", size = "medium", className, style, ...rest },
  ref,
) {
  const current = value ?? defaultValue ?? min;
  const fill = max > min ? ((current - min) / (max - min)) * 100 : 0;
  return (
    <input
      {...rest}
      ref={ref}
      type="range"
      min={min}
      max={max}
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      className={cx("ui-slider", COLOR[color], size === "small" && "ui-sm", className)}
      style={{ "--ui-slider-fill": `${fill}%`, ...style } as CSSProperties}
      onChange={(event) => {
        event.target.style.setProperty("--ui-slider-fill", `${((Number(event.target.value) - min) / (max - min)) * 100}%`);
        onChange?.(event, Number(event.target.value));
      }}
    />
  );
});

/* ------------------------------------------------------------------- rating */

export interface RatingProps extends Omit<ComponentPropsWithoutRef<"fieldset">, "onChange"> {
  value?: number | null;
  defaultValue?: number;
  onChange?: (event: ChangeEvent<HTMLInputElement>, value: number | null) => void;
  max?: number;
  /** display granularity for the read-only form; radios are whole stars */
  precision?: number;
  readOnly?: boolean;
  disabled?: boolean;
  size?: "small" | "medium" | "large";
  color?: Color;
  name?: string;
}

export function Rating({
  value,
  defaultValue,
  onChange,
  max = 5,
  readOnly,
  disabled,
  size = "medium",
  color = "warning",
  name,
  className,
  ...rest
}: RatingProps) {
  const generated = useId();
  const sizeClass = size === "small" ? "ui-sm" : size === "large" ? "ui-lg" : "";
  if (readOnly) {
    return (
      <span
        className={cx("ui-rating", COLOR[color], sizeClass, className)}
        role="img"
        aria-label={`${value ?? 0} out of ${max}`}
        style={{ "--ui-rating-value": value ?? 0 } as CSSProperties}
      />
    );
  }
  return (
    <fieldset {...rest} className={cx("ui-rating", COLOR[color], sizeClass, className)} disabled={disabled}>
      {Array.from({ length: max }, (_, index) => index + 1).map((star) => (
        <label key={star} className="ui-rating-star">
          <input
            type="radio"
            name={name ?? generated}
            value={star}
            checked={value != null ? Math.round(value) === star : undefined}
            defaultChecked={value == null && defaultValue === star ? true : undefined}
            disabled={disabled}
            onChange={(event) => onChange?.(event, Number(event.target.value))}
          />
          <span className="sr-only">{star} {star === 1 ? "star" : "stars"}</span>
        </label>
      ))}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ toggles */

interface ToggleGroupSettings {
  value: string | string[] | null;
  exclusive?: boolean;
  onChange?: (event: SyntheticEvent, value: string | string[] | null) => void;
  color?: Color;
  size?: "small" | "medium";
  disabled?: boolean;
}

const ToggleGroupContext = createContext<ToggleGroupSettings | null>(null);

export interface ToggleButtonGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "value"> {
  value?: string | string[] | null;
  /** one pressed at a time — like MUI; picking the pressed one clears it */
  exclusive?: boolean;
  onChange?: (event: SyntheticEvent, value: string | string[] | null) => void;
  color?: Color;
  size?: "small" | "medium";
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
}

export function ToggleButtonGroup({
  value = null,
  exclusive,
  onChange,
  color = "primary",
  size = "medium",
  disabled,
  orientation,
  className,
  children,
  ...rest
}: ToggleButtonGroupProps) {
  return (
    <ToggleGroupContext.Provider value={{ value, exclusive, onChange, color, size, disabled }}>
      <div
        {...rest}
        role="group"
        data-orientation={orientation === "vertical" ? "vertical" : undefined}
        className={cx("ui-toggle-group", className)}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
}

export interface ToggleButtonProps extends ComponentPropsWithoutRef<"button"> {
  value: string;
  color?: Color;
  size?: "small" | "medium";
}

export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { value, color, size, disabled, className, onClick, ...rest },
  ref,
) {
  const group = useContext(ToggleGroupContext);
  const pressed = Array.isArray(group?.value) ? group.value.includes(value) : group?.value === value;
  return (
    <button
      type="button"
      {...rest}
      ref={ref}
      disabled={disabled ?? group?.disabled}
      aria-pressed={pressed}
      className={cx("ui-toggle", COLOR[color ?? group?.color ?? "primary"], (size ?? group?.size) === "small" && "ui-sm", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!group) return;
        const list = Array.isArray(group.value) ? group.value : [];
        const next = group.exclusive
          ? pressed ? null : value
          : pressed ? list.filter((item) => item !== value) : [...list, value];
        group.onChange?.(event, next);
      }}
    />
  );
});
