import type { MutableRefObject, Ref, RefCallback } from "react";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as MutableRefObject<T | null>).current = node;
    }
  };
}

export type Color = "primary" | "secondary" | "success" | "warning" | "error" | "info" | "default" | "inherit";

export const COLOR: Record<Color, string> = {
  primary: "ui-primary",
  info: "ui-info",
  secondary: "ui-secondary",
  success: "ui-success",
  warning: "ui-warning",
  error: "ui-danger",
  default: "",
  inherit: "",
};
