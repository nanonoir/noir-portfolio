import type { CSSProperties } from "react";

export const intensities = ["none", "subtle", "expressive"] as const;
export const pulseModes = ["off", "press", "hover"] as const;
export interface InteractionEffects {
  intensity?: (typeof intensities)[number];
  tilt?: boolean;
  contentWobble?: boolean;
  pulse?: (typeof pulseModes)[number];
}
export type EffectStyle = CSSProperties & Record<`--mui-${string}`, string | number>;

/** Omitted fields retain scope inheritance, including explicit false and off. */
export function interactionEffectStyle(effects?: InteractionEffects): EffectStyle {
  const style: EffectStyle = {};
  if (effects?.tilt !== undefined) style["--mui-interaction-tilt-enabled"] = Number(effects.tilt);
  if (effects?.contentWobble !== undefined) style["--mui-interaction-content-wobble-enabled"] = Number(effects.contentWobble);
  if (effects?.pulse !== undefined) {
    style["--mui-interaction-pulse-press-enabled"] = Number(effects.pulse === "press");
    style["--mui-interaction-pulse-hover-animation"] = effects.pulse === "hover" ? "mui-interaction-hover-pulse" : "none";
  }
  return style;
}
