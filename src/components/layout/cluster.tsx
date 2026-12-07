import type { ComponentProps } from "react";
import { cn } from "cn";
import {
  alignClasses,
  gapClasses,
  type LayoutAlign,
  type LayoutGap,
} from "./spacing";

export function Cluster({
  gap = "md",
  align = "center",
  className,
  ...props
}: ComponentProps<"div"> & { gap?: LayoutGap; align?: LayoutAlign }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-wrap",
        gapClasses[gap],
        alignClasses[align],
        className,
      )}
      {...props}
    />
  );
}
