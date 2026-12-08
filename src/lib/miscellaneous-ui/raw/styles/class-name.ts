import { cn } from "cn";

/** Preserve Base UI's state-aware className contract without styling its state. */
export function rawClassName<State>(base: string, value?: string | ((state: State) => string | undefined)) {
  return typeof value === "function" ? (state: State) => cn(base, value(state)) : cn(base, value);
}
