"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Outline } from "@/lib/miscellaneous-ui/raw/shape/outline";

const badgeVariants = cva("mui-raw-badge", { variants: { variant: { default: "", secondary: "mui-raw-badge-secondary", destructive: "mui-raw-badge-destructive", outline: "mui-raw-badge-outline", ghost: "mui-raw-badge-ghost", link: "mui-raw-badge-link" } }, defaultVariants: { variant: "default" } });
function Badge({ className, children, variant = "default", render, ...props }: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({ defaultTagName: "span", render, state: { slot: "badge", variant }, props: mergeProps<"span">({ className: cn(badgeVariants({ variant }), className), children: <><span className="mui-raw-badge-decoration" aria-hidden="true"><Outline proportion="compact" /><span className="mui-raw-badge-conventional" /></span><span className="mui-raw-badge-content">{children}</span></> }, props) });
}
export { Badge, badgeVariants };
