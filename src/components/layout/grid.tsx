import type { ComponentProps } from "react";
import { cn } from "cn";
import { gapClasses, type LayoutGap } from "./spacing";

const columnsClasses = {
  2: "grid-cols-1 lg:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
} as const;

/** Presets use viewport md/lg. Omit columns for complete local template control. */
export function Grid({
  columns,
  gap = "md",
  className,
  ...props
}: ComponentProps<"div"> & {
  columns?: keyof typeof columnsClasses;
  gap?: LayoutGap;
}) {
  return (
    <div
      className={cn(
        "grid min-w-0 *:min-w-0",
        gapClasses[gap],
        columns && columnsClasses[columns],
        className,
      )}
      {...props}
    />
  );
}
