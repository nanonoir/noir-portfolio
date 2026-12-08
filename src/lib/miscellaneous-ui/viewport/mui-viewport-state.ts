export type CornerPlacement = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type ScrollVisibility =
  | { mode: "always" }
  | { mode: "after-threshold"; threshold?: number }
  | { mode: "before-threshold"; threshold?: number }
  | { mode: "scroll-direction"; threshold?: number; tolerance?: number };

export type VisibilityMode = ScrollVisibility["mode"];

/** Runtime-safe policy. Threshold/tolerance are always concrete; modes that ignore them still carry the defaults. */
export interface ViewportPolicy {
  mode: VisibilityMode;
  threshold: number;
  tolerance: number;
}

export const defaultThreshold = 200;
export const defaultTolerance = 8;

const modes: readonly VisibilityMode[] = ["always", "after-threshold", "before-threshold", "scroll-direction"];

/** Accepts only finite nonnegative numbers; zero is valid. */
function nonnegative(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;
}

/**
 * Normalizes untrusted runtime input. Unknown or missing modes use `fallback`
 * (the component default), which is normalized with the same rules.
 */
export function normalizeVisibility(input: unknown, fallback: ScrollVisibility = { mode: "always" }): ViewportPolicy {
  const read = (value: unknown): ViewportPolicy | null => {
    if (typeof value !== "object" || value === null) return null;
    const { mode, threshold, tolerance } = value as { mode?: unknown; threshold?: unknown; tolerance?: unknown };
    if (typeof mode !== "string" || !modes.includes(mode as VisibilityMode)) return null;
    return {
      mode: mode as VisibilityMode,
      // Threshold/tolerance on modes that do not accept them are ignored.
      threshold: mode === "always" ? defaultThreshold : nonnegative(threshold, defaultThreshold),
      tolerance: mode === "scroll-direction" ? nonnegative(tolerance, defaultTolerance) : defaultTolerance,
    };
  };
  return read(input) ?? read(fallback) ?? { mode: "always", threshold: defaultThreshold, tolerance: defaultTolerance };
}

/** Clamps a sample to the document's scrollable range, dropping negative overscroll and bottom bounce. */
export function clampScrollY(y: number, maxY: number) {
  const range = Number.isFinite(maxY) && maxY > 0 ? maxY : 0;
  const offset = Number.isFinite(y) ? y : 0;
  return Math.min(Math.max(offset, 0), range);
}

export interface VisibilityState {
  policy: ViewportPolicy;
  /** Previous clamped offset. */
  y: number;
  /** Direction currently accumulating (scroll-direction only): 1 down, -1 up, 0 none observed. */
  direction: -1 | 0 | 1;
  /** Offset where the current directional accumulation started. */
  origin: number;
  /** Latest qualified visibility, independent of protection. */
  intent: boolean;
}

function samePolicy(a: ViewportPolicy, b: ViewportPolicy) {
  return a.mode === b.mode && a.threshold === b.threshold && a.tolerance === b.tolerance;
}

function staticIntent(policy: ViewportPolicy, y: number) {
  if (policy.mode === "after-threshold") return y > policy.threshold;
  if (policy.mode === "before-threshold") return y <= policy.threshold;
  return true;
}

/** Baseline without an invented direction. Direction mode starts visible. */
function baseline(policy: ViewportPolicy, y: number): VisibilityState {
  return { policy, y, direction: 0, origin: y, intent: staticIntent(policy, y) };
}

/** Initial state: what the server and the first client render derive from `y = 0`. */
export function createVisibilityState(policy: ViewportPolicy): VisibilityState {
  return baseline(policy, 0);
}

export interface VisibilitySample {
  y: number;
  maxY: number;
  policy: ViewportPolicy;
  /** Establish a baseline at this offset (initialization, hydration sync). */
  reset?: boolean;
}

export function advanceVisibility(state: VisibilityState, sample: VisibilitySample): VisibilityState {
  const { policy } = sample;
  const y = clampScrollY(sample.y, sample.maxY);
  // Reconfiguration drops stale accumulation and reevaluates at the current offset.
  if (sample.reset || !samePolicy(state.policy, policy)) return baseline(policy, y);
  if (policy.mode !== "scroll-direction") return { ...state, y, intent: staticIntent(policy, y) };

  if (y <= policy.threshold) return { ...state, y, direction: 0, origin: y, intent: true };

  let { direction, origin } = state;
  // A downward exit from the top region accumulates from the threshold boundary.
  if (state.y <= policy.threshold) { direction = 1; origin = policy.threshold; }
  else {
    const sign = Math.sign(y - state.y);
    if (sign !== 0 && sign !== direction) { direction = sign as -1 | 1; origin = state.y; }
  }
  if (direction === 0) return { ...state, y, origin };
  const distance = Math.abs(y - origin);
  const qualified = distance > 0 && distance >= policy.tolerance;
  return { ...state, y, direction, origin, intent: qualified ? direction === -1 : state.intent };
}

/** Protection overrides hiding; releasing it resolves the latest intent without a new sample. */
export function resolveVisibility(state: VisibilityState, protectedByFocus: boolean) {
  return protectedByFocus || state.intent;
}
