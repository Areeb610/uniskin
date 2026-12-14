"use client";

import {
  forwardRef,
  isValidElement,
  useId,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { cx } from "./shared.js";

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

export function MenuItem(props: ComponentPropsWithoutRef<"option">) {
  return <option {...props} />;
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
      <div className="ui-input flex flex-wrap items-center gap-1" aria-disabled={disabled || undefined} aria-invalid={field.error || undefined}>
        {multiple
          ? selected.slice(0, selected.length - hidden).map((item) => (
              <span key={getOptionLabel(item)} className="ui-badge ui-soft">
                {getOptionLabel(item)}
                {disabled ? null : (
                  <button
                    type="button"
                    className="cursor-pointer"
                    aria-label={`Remove ${getOptionLabel(item)}`}
                    onClick={(event) => pick(event, item)}
                  >
                    ×
                  </button>
                )}
              </span>
            ))
          : null}
        {hidden ? <span className="text-sm opacity-70">+{hidden}</span> : null}
        <input
          id={inputId}
          className="min-w-16 flex-1 border-0 bg-transparent p-0 outline-none"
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
      </div>
      {open && !disabled ? (
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable={multiple || undefined}
          className="ui-card absolute top-full z-50 m-0 mt-1 max-h-60 w-full list-none overflow-auto p-1"
          onMouseDown={(event) => event.preventDefault()} // keep focus in the input
        >
          {matches.map((option, index) => (
            <li
              key={getOptionLabel(option)}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={isSelected(option)}
              className={cx("ui-menu-item", index === current && "ui-active")}
              onMouseEnter={() => setActive(index)}
              onClick={(event) => pick(event, option)}
            >
              <span className="w-4" aria-hidden="true">
                {isSelected(option) ? "✓" : ""}
              </span>
              {getOptionLabel(option)}
            </li>
          ))}
          {matches.length === 0 ? <li className="p-2 text-sm opacity-70">No options</li> : null}
        </ul>
      ) : null}
      {field.helperText ? <p className={field.error ? "ui-field-error" : "ui-field-hint"}>{field.helperText}</p> : null}
    </div>
  );
}
