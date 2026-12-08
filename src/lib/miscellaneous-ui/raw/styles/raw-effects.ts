import { interactionEffectStyle, type InteractionEffects } from "@/lib/miscellaneous-ui/interactions/effects";

export const morphModes = ["off", "hover", "continuous"] as const;
export interface RawEffects extends InteractionEffects {
  morph?: (typeof morphModes)[number];
}
export function rawEffectStyle(effects?: RawEffects) {
  const style = interactionEffectStyle(effects);
  if (effects?.morph !== undefined) {
    style["--mui-raw-morph-hover-animation"] = effects.morph === "hover" ? "mui-raw-comic-frame" : "none";
    style["--mui-raw-morph-continuous-animation"] = effects.morph === "continuous" ? "mui-raw-comic-frame" : "none";
  }
  return style;
}
