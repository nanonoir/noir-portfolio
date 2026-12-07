import type { ComponentProps } from "react";
import { cn } from "cn";
import { Outline } from "@/lib/miscellaneous-ui/raw/shape/outline";
import { rawEffectStyle, type RawEffects } from "@/lib/miscellaneous-ui/raw/styles/raw-effects";

function Card({ className, style, effects, children, size = "default", proportion = "landscape", ...props }: ComponentProps<"div"> & { effects?: RawEffects; "data-interaction"?: RawEffects["intensity"]; size?: "default" | "sm"; proportion?: "landscape" | "portrait" }) {
  return <div {...props} data-interaction={effects?.intensity ?? props["data-interaction"]} style={{ ...rawEffectStyle(effects), ...style }} data-slot="card" data-size={size} className={cn("mui-raw-card mui-interaction-target", className)}>
    <div className="mui-interaction-pulse mui-raw-decoration" aria-hidden="true"><div className="mui-interaction-tilt mui-raw-decoration">
      <Outline proportion={proportion} />
      <div className="mui-raw-surface-conventional" />
    </div></div>
    <div className="mui-raw-card-body">{children}</div>
  </div>;
}
function CardHeader({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="card-header" className={cn("mui-raw-card-header", className)} />; }
function CardTitle({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="card-title" className={cn("mui-raw-card-title", className)} />; }
function CardDescription({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="card-description" className={cn("mui-raw-card-description", className)} />; }
function CardAction({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="card-action" className={cn("mui-raw-card-action", className)} />; }
function CardContent({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="card-content" className={className} />; }
function CardFooter({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="card-footer" className={cn("mui-raw-card-footer", className)} />; }
export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter };
