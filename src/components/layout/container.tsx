import type { ComponentProps } from "react";
import { cn } from "cn";

const sizes = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
  full: "max-w-none",
} as const;

/** Border-box caps include gutters. Customize gutter variables when composing Bleed. */
export function Container({
  size = "default",
  className,
  ...props
}: ComponentProps<"div"> & { size?: keyof typeof sizes }) {
  return (
    <div
      className={cn(
        "box-border mx-auto w-full min-w-0",
        "[--mui-layout-gutter-left:1rem] [--mui-layout-gutter-right:1rem] sm:[--mui-layout-gutter-left:1.5rem] sm:[--mui-layout-gutter-right:1.5rem] lg:[--mui-layout-gutter-left:2rem] lg:[--mui-layout-gutter-right:2rem]",
        "pl-[var(--mui-layout-gutter-left)] pr-[var(--mui-layout-gutter-right)]",
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
