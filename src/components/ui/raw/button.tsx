import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "cn";
import { cva, type VariantProps } from "class-variance-authority";
import { Outline } from "@/lib/miscellaneous-ui/raw/shape/outline";
import type { RawProportion } from "@/lib/miscellaneous-ui/raw/shape/paths";
import { rawEffectStyle, type RawEffects } from "@/lib/miscellaneous-ui/raw/styles/raw-effects";

const buttonVariants = cva("mui-raw-button mui-interaction-target", {
  variants: {
    variant: { default: "", outline: "mui-raw-button-outline", secondary: "mui-raw-button-secondary", ghost: "mui-raw-button-ghost", destructive: "mui-raw-button-destructive", link: "mui-raw-button-link" },
    size: { default: "", xs: "mui-raw-button-xs", sm: "mui-raw-button-sm", lg: "mui-raw-button-lg", icon: "mui-raw-button-icon", "icon-xs": "mui-raw-button-icon", "icon-sm": "mui-raw-button-icon", "icon-lg": "mui-raw-button-icon mui-raw-button-lg" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

function Button({ className, style, effects, children, variant = "default", size = "default", proportion = "compact", ...props }: ButtonPrimitive.Props & VariantProps<typeof buttonVariants> & { effects?: RawEffects; "data-interaction"?: RawEffects["intensity"]; "data-slot"?: string; proportion?: Extract<RawProportion, "compact" | "wide" | "multiline"> }) {
  return <ButtonPrimitive {...props} data-interaction={effects?.intensity ?? props["data-interaction"]} style={typeof style === "function" ? state => ({ ...rawEffectStyle(effects), ...style(state) }) : { ...rawEffectStyle(effects), ...style }} data-slot={props["data-slot"] ?? "button"} className={typeof className === "function" ? state => cn(buttonVariants({ variant, size }), className(state)) : cn(buttonVariants({ variant, size }), className)}>
    <span className="mui-raw-button-presentation mui-interaction-layout">
      <span className="mui-raw-button-face mui-interaction-layout">
        <span className="mui-interaction-pulse mui-raw-decoration" aria-hidden="true"><span className="mui-interaction-tilt mui-raw-decoration">
          <Outline proportion={proportion} />
          <span className="mui-raw-button-conventional" />
        </span></span>
        <span className="mui-raw-button-content mui-interaction-shake">{children}</span>
      </span>
    </span>
  </ButtonPrimitive>;
}
export { Button, buttonVariants };
