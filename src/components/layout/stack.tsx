import type { ComponentProps } from "react";
import { cn } from "cn";
import {
  alignClasses,
  gapClasses,
  type LayoutAlign,
  type LayoutGap,
} from "./spacing";

export function Stack({
  gap = "md",
  align = "stretch",
  className,
  ...props
}: ComponentProps<"div"> & { gap?: LayoutGap; align?: LayoutAlign }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col",
        gapClasses[gap],
        alignClasses[align],
        className,
      )}
      {...props}
    />
  );
}
