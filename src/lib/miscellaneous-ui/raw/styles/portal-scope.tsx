import type { CSSProperties, ReactNode } from "react";
import type { RawShape } from "@/lib/miscellaneous-ui/raw/shape/raw-shape";
import { rawEffectStyle, type RawEffects } from "@/lib/miscellaneous-ui/raw/styles/raw-effects";

interface ScopeOptions {
  effects?: RawEffects;
  interaction?: RawEffects["intensity"];
  colorScheme?: "light" | "dark";
  styleVariables?: CSSProperties;
}
export type PortalScope = ScopeOptions & ({ style: "raw"; shape: RawShape } | { style: "default"; shape: Exclude<RawShape, "irregular"> });

/** Declarative DOM scope only: no trigger discovery or token synchronization. */
export function RawPortalScope({ scope, children }: { scope?: PortalScope; children: ReactNode }) {
  return <div data-style={scope?.style} data-shape={scope?.shape} data-interaction={scope?.effects?.intensity ?? scope?.interaction} data-color-scheme={scope?.style === "default" ? scope.colorScheme : undefined} style={{ ...rawEffectStyle(scope?.effects), ...scope?.styleVariables }}>{children}</div>;
}

export function rawPopupStyle<State>(effects?: RawEffects, style?: CSSProperties | ((state: State) => CSSProperties | undefined)) {
  return typeof style === "function" ? (state: State) => ({ ...rawEffectStyle(effects), ...style(state) }) : { ...rawEffectStyle(effects), ...style };
}
