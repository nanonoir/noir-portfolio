import type { ComponentProps } from "react";
import { cn } from "cn";
import { interactionEffectStyle, type InteractionEffects, type EffectStyle } from "@/lib/miscellaneous-ui/interactions/effects";

export const headingTags = ["h1", "h2"] as const;
type HeadingEffects = Pick<InteractionEffects, "intensity" | "contentWobble">;
type HeadingProps = Omit<ComponentProps<"h2">, "children"> & { as?: (typeof headingTags)[number]; children: string; wordWobble?: boolean; effects?: HeadingEffects; "data-interaction"?: InteractionEffects["intensity"] };
function Heading({ as: Tag = "h2", children, wordWobble = false, effects, className, style, ...props }: HeadingProps) {
  return <Tag {...props} data-interaction={effects?.intensity ?? props["data-interaction"]} className={cn("mui-raw-heading", wordWobble && "mui-interaction-target", className)} style={{ ...interactionEffectStyle(effects), ...style }}>
    {wordWobble ? children.split(/(\s+)/).map((token, index) => /^\s+$/.test(token) ? token : <span key={index} className="mui-raw-heading-word mui-interaction-shake" style={{ "--mui-raw-word-duration": `${800 + (index % 3) * 80}ms`, "--mui-raw-word-delay": `${-(index % 4) * 90}ms` } as EffectStyle}>{token}</span>) : children}
  </Tag>;
}
export { Heading, type HeadingProps, type HeadingEffects };
