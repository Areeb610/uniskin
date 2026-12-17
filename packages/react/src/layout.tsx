"use client";

import {
  Children,
  createContext,
  createElement,
  forwardRef,
  useContext,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
} from "react";
import { cx } from "./shared.js";

/* ---------------------------------------------------------------------- box */

export interface BoxProps extends HTMLAttributes<HTMLElement> {
  component?: ElementType;
}

export const Box = forwardRef<HTMLElement, BoxProps>(function Box({ component = "div", ...rest }, ref) {
  return createElement(component, { ...rest, ref });
});

/* --------------------------------------------------------------------- grid */

type Span = number | "auto" | boolean;
const BREAKPOINTS = ["xs", "sm", "md", "lg", "xl"] as const;

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  container?: boolean;
  item?: boolean;
  xs?: Span;
  sm?: Span;
  md?: Span;
  lg?: Span;
  xl?: Span;
  columns?: number;
  spacing?: number;
  rowSpacing?: number;
  columnSpacing?: number;
  direction?: CSSProperties["flexDirection"];
  alignItems?: CSSProperties["alignItems"];
  justifyContent?: CSSProperties["justifyContent"];
  wrap?: CSSProperties["flexWrap"];
  component?: ElementType;
}

const Gaps = createContext({ row: "0px", col: "0px", columns: 12 });
const gap = (units: number) => `calc(var(--mui-spacing, 8px) * ${units})`;

/** MUI v5 `Grid` (`item xs md`), with 8px spacing units and its breakpoints. */
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  {
    container,
    item,
    xs,
    sm,
    md,
    lg,
    xl,
    columns,
    spacing = 0,
    rowSpacing = spacing,
    columnSpacing = spacing,
    direction,
    alignItems,
    justifyContent,
    wrap,
    component: Tag = "div",
    className,
    style,
    ...rest
  },
  ref,
) {
  const parent = useContext(Gaps);
  const total = columns ?? parent.columns;
  const spans = { xs, sm, md, lg, xl };
  const isItem = item || BREAKPOINTS.some((bp) => spans[bp] !== undefined);
  const vars: Record<string, string | number> = {};

  if (container) {
    vars["--usk-row"] = gap(rowSpacing);
    vars["--usk-col"] = gap(columnSpacing);
  }
  if (isItem) {
    vars["--usk-pt"] = parent.row;
    vars["--usk-pl"] = parent.col;
    /* every breakpoint is set, so a nested item never inherits its parent's */
    let span: Span | undefined;
    for (const bp of BREAKPOINTS) {
      span = spans[bp] ?? span;
      const fixed = typeof span === "number" ? `${Math.round((span / parent.columns) * 1e6) / 1e4}%` : undefined;
      vars[`--usk-w-${bp}`] = fixed ?? (span === true ? "0px" : "initial");
      vars[`--usk-m-${bp}`] = fixed ?? (span === true ? "100%" : "initial");
      vars[`--usk-g-${bp}`] = span === true ? 1 : 0;
    }
  }

  const element = (
    <Tag
      {...rest}
      ref={ref}
      className={cx(container && "usk-grid-container", isItem && "usk-grid-item", className)}
      style={{ ...vars, flexDirection: direction, alignItems, justifyContent, flexWrap: wrap, ...style } as CSSProperties}
    />
  );
  return container ? (
    <Gaps.Provider value={{ row: gap(rowSpacing), col: gap(columnSpacing), columns: total }}>{element}</Gaps.Provider>
  ) : (
    element
  );
});

/* --------------------------------------------------------------- typography */

export type TypographyVariant =
  | "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
  | "subtitle1" | "subtitle2" | "body1" | "body2" | "caption" | "overline";

const TAGS: Record<TypographyVariant, ElementType> = {
  h1: "h1", h2: "h2", h3: "h3", h4: "h4", h5: "h5", h6: "h6",
  subtitle1: "h6", subtitle2: "h6", body1: "p", body2: "p", caption: "span", overline: "span",
};

const COLORS: Record<string, string> = {
  primary: "var(--ui-primary)",
  secondary: "var(--ui-secondary)",
  error: "var(--ui-danger)",
  success: "var(--ui-success)",
  warning: "var(--ui-warning)",
  "text.primary": "var(--ui-surface-fg)",
  "text.secondary": "color-mix(in oklab, var(--ui-surface-fg) 60%, transparent)",
  textSecondary: "color-mix(in oklab, var(--ui-surface-fg) 60%, transparent)",
};

export interface TypographyProps extends Omit<HTMLAttributes<HTMLElement>, "color"> {
  variant?: TypographyVariant;
  component?: ElementType;
  color?: string;
  align?: "left" | "center" | "right" | "justify";
  gutterBottom?: boolean;
  noWrap?: boolean;
}

export const Typography = forwardRef<HTMLElement, TypographyProps>(function Typography(
  { variant = "body1", component, color, align, gutterBottom, noWrap, className, style, ...rest },
  ref,
) {
  const Tag = component ?? TAGS[variant];
  return (
    <Tag
      {...rest}
      ref={ref}
      className={cx("usk-type", `usk-${variant}`, gutterBottom && "usk-gutter", noWrap && "usk-nowrap", className)}
      style={{ color: color ? (COLORS[color] ?? color) : undefined, textAlign: align, ...style }}
    />
  );
});

/* --------------------------------------------------------------------- stack */

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: CSSProperties["flexDirection"];
  spacing?: number;
  divider?: boolean;
  alignItems?: CSSProperties["alignItems"];
  justifyContent?: CSSProperties["justifyContent"];
}

/** MUI `Stack`: a flex column/row whose gap uses the 8px spacing unit. */
export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  { direction = "column", spacing = 0, divider, alignItems, justifyContent, className, style, children, ...rest },
  ref,
) {
  const items = divider ? Children.toArray(children).flatMap((child, index) => (index === 0 ? [child] : [<hr key={`divider-${index}`} className="ui-separator m-0" />, child])) : children;
  return (
    <div
      {...rest}
      ref={ref}
      className={className}
      style={{ display: "flex", flexDirection: direction, gap: gap(spacing), alignItems, justifyContent, ...style }}
    >
      {items}
    </div>
  );
});

/* ----------------------------------------------------------------- container */

const CONTAINER_MAX = { xs: "27rem", sm: "37.5rem", md: "56rem", lg: "75rem", xl: "90rem" } as const;

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  maxWidth?: keyof typeof CONTAINER_MAX | false;
  /** fluid width: no max */
  disableGutters?: boolean;
}

export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { maxWidth = "lg", disableGutters, className, style, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={className}
      style={{
        width: "100%",
        marginInline: "auto",
        maxWidth: maxWidth === false ? undefined : CONTAINER_MAX[maxWidth],
        paddingInline: disableGutters ? 0 : "1rem",
        ...style,
      }}
    />
  );
});
