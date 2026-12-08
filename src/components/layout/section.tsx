import type { ComponentProps } from "react";
import { cn } from "cn";

const spacings = {
  none: "py-0",
  sm: "py-4 md:py-6 lg:py-8",
  md: "py-8 md:py-12 lg:py-16",
  lg: "py-12 md:py-16 lg:py-24",
  xl: "py-16 md:py-24 lg:py-32",
} as const;

export function Section({
  spacing = "md",
  className,
  ...props
}: ComponentProps<"section"> & { spacing?: keyof typeof spacings }) {
  return <section className={cn(spacings[spacing], className)} {...props} />;
}
