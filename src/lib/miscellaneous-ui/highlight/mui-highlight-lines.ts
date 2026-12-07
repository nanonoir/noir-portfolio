/**
 * Pure geometry, timing and observation of the shared Highlight. No React and no randomness: the same input always
 * yields the same output, so a collection shape can never cause a hydration mismatch.
 */
export type HighlightVariant = "marker" | "underline";
export type HighlightTrigger = "inView" | "hover";
/** `expressive` is the original reveal; `subtle` is fixed filled ink uncovered by a travelling region. */
export type HighlightTreatment = "expressive" | "subtle";
/** `clip` reveals a filled shape with a `clip-path` transition; `draw` strokes it with `stroke-dashoffset`. */
export type HighlightReveal = "clip" | "draw";

export interface HighlightPath {
  d: string;
  /** Defaults to `clip` for marker and `draw` for underline. */
  reveal?: HighlightReveal;
  /**
   * Per-line custom properties on the path: `--mui-highlight-line-ease` sets that line's timing (below the consumer's
   * `--mui-highlight-ease`), others are private channels for the collection's paint CSS.
   */
  style?: Record<`--${string}`, string | number>;
}
/**
 * Collection shape contract. The box is `width` × `height` with its origin at the top left; a path may overshoot it on
 * any edge. `lineIndex` is the only seed: vary the shape per line from it, never from `Math.random`.
 */
export type HighlightShape = (width: number, height: number, lineIndex: number) => string | HighlightPath;
export type HighlightShapes = Record<HighlightVariant, HighlightShape>;

export interface HighlightRect { left: number; top: number; width: number; height: number }
export interface HighlightLine { x: number; y: number; width: number; height: number }

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * One box per rendered line, relative to the overlay's own origin. Fragments that share a line (bidi runs, nested
 * inline boxes) are merged; empty fragments are dropped.
 */
export function highlightLines(rects: ArrayLike<HighlightRect>, origin: { left: number; top: number }): HighlightLine[] {
  const lines: { left: number; top: number; right: number; bottom: number }[] = [];
  for (const rect of Array.from(rects)) {
    if (!(rect.width > 0.5 && rect.height > 0)) continue;
    const middle = rect.top + rect.height / 2;
    const line = lines.find(entry => middle > entry.top && middle < entry.bottom);
    if (line) {
      line.left = Math.min(line.left, rect.left);
      line.top = Math.min(line.top, rect.top);
      line.right = Math.max(line.right, rect.left + rect.width);
      line.bottom = Math.max(line.bottom, rect.top + rect.height);
    } else lines.push({ left: rect.left, top: rect.top, right: rect.left + rect.width, bottom: rect.top + rect.height });
  }
  return lines.map(line => ({ x: round(line.left - origin.left), y: round(line.top - origin.top), width: round(line.right - line.left), height: round(line.bottom - line.top) }));
}

/**
 * The box a shape is drawn in: anchored to the bottom of its line and `size` tall. A marker without a size covers
 * the whole line box; an underline falls back to 2px.
 */
export function highlightBox(line: HighlightLine, variant: HighlightVariant, size: number): HighlightLine {
  const height = size > 0 ? size : variant === "marker" ? line.height : 2;
  return { x: line.x, y: round(line.y + line.height - height), width: line.width, height: round(height) };
}

/** Sequential reveal at constant speed: each line's start and share are fractions of the total duration. */
export function highlightTimeline(widths: readonly number[]): { start: number; share: number }[] {
  const total = widths.reduce((sum, width) => sum + width, 0);
  let elapsed = 0;
  return widths.map(width => {
    const share = total > 0 ? width / total : 1 / widths.length;
    const start = elapsed;
    elapsed += share;
    return { start: Math.round(start * 10000) / 10000, share: Math.round(share * 10000) / 10000 };
  });
}

export type HighlightEvent = "intersect" | "enter" | "focus" | "leave" | "blur";
/** Only these events start a reveal. Leaving or blurring never cancels, reverses or replays it. */
export function highlightStarts(trigger: HighlightTrigger, event: HighlightEvent): boolean {
  return trigger === "inView" ? event === "intersect" : event === "enter" || event === "focus";
}

export type HighlightPhase = "pending" | "idle" | "active";
/** `pending` paints nothing until measured, `idle` waits for the trigger, `active` is the final state for good. */
export function highlightPhase(measured: boolean, started: boolean): HighlightPhase {
  return !measured ? "pending" : started ? "active" : "idle";
}

/** Straight baseline shapes: a plain band and a plain centred stroke. */
export const straightHighlightShapes: HighlightShapes = {
  marker: (width, height) => `M0 0H${width}V${height}H0Z`,
  underline: (width, height) => `M0 ${height / 2}H${width}`,
};

/** The nearest interactive container whose hover or focus starts a `hover` highlight. */
export const highlightInteractiveSelector = 'a[href], button, summary, label, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';
/** Where the reveal has no travel, it starts as soon as it is measured, whatever the trigger. */
export const highlightStillSelector = '[data-interaction="none"]';
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** Inline boxes report no size to `ResizeObserver`, so the nearest non-inline ancestor is observed instead. */
function blockContainer(root: Element): Element {
  let node = root.parentElement;
  while (node?.parentElement && ["inline", "contents"].includes(getComputedStyle(node).display)) node = node.parentElement;
  return node ?? root;
}

export interface HighlightObservation {
  variant: HighlightVariant;
  trigger: HighlightTrigger;
  /** Called with the shape boxes whenever they change. */
  onLines: (lines: HighlightLine[]) => void;
  /** Called at most once, after the first measured lines had two frames to render in their initial state. */
  onStart: () => void;
}

/**
 * Wires measurement (first layout, container resize, loaded fonts) and the trigger of one highlight. Returns the
 * cleanup. `--mui-highlight-size` is read through the overlay's own resolved `stroke-width`.
 */
export function observeHighlight(root: HTMLElement, overlay: SVGSVGElement, { variant, trigger, onLines, onStart }: HighlightObservation): () => void {
  let alive = true, measured = false, requested = false, started = false, last = "";
  const cleanups: (() => void)[] = [];
  const frame = (callback: () => void) => typeof requestAnimationFrame === "function" ? requestAnimationFrame(callback) : callback();
  const begin = () => {
    if (started || !requested || !measured) return;
    started = true;
    // Two frames: the lines must be painted in their initial state before the transition can run.
    frame(() => frame(() => { if (alive) onStart(); }));
  };
  const measure = () => {
    if (!alive) return;
    const size = Number.parseFloat(getComputedStyle(overlay).strokeWidth) || 0;
    const lines = highlightLines(root.getClientRects(), overlay.getBoundingClientRect()).map(line => highlightBox(line, variant, size));
    const key = JSON.stringify(lines);
    if (key === last) return;
    last = key;
    onLines(lines);
    if (lines.length) { measured = true; begin(); }
  };
  // The trigger is single use: once it fires, its listeners go away and nothing can cancel or replay the reveal.
  const triggers: (() => void)[] = [];
  const request = () => { requested = true; triggers.splice(0).forEach(cleanup => cleanup()); begin(); };

  if (typeof ResizeObserver === "function") {
    // Observation delivers a first entry after layout, so the initial measurement needs no separate call.
    const resize = new ResizeObserver(measure);
    resize.observe(blockContainer(root));
    cleanups.push(() => resize.disconnect());
  } else measure();
  const fonts = typeof document === "undefined" ? undefined : document.fonts;
  void fonts?.ready.then(measure);
  // Fonts requested after `ready` resolved (late or lazy loads) still change the line boxes.
  if (typeof fonts?.addEventListener === "function") {
    for (const type of ["loadingdone", "loadingerror"] as const) {
      fonts.addEventListener(type, measure);
      cleanups.push(() => fonts.removeEventListener(type, measure));
    }
  }

  if (trigger === "hover") {
    const target = root.closest(highlightInteractiveSelector) ?? root;
    const listen = (type: string, event: HighlightEvent) => {
      const handler = () => { if (highlightStarts(trigger, event)) request(); };
      target.addEventListener(type, handler);
      triggers.push(() => target.removeEventListener(type, handler));
    };
    listen("pointerenter", "enter");
    listen("focusin", "focus");
  } else if (typeof IntersectionObserver === "function") {
    const view = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting) && highlightStarts(trigger, "intersect")) request(); });
    view.observe(root);
    triggers.push(() => view.disconnect());
  } else request();

  // Reduced motion and data-interaction="none" bypass the trigger: the final shape shows once measured.
  const reduced = typeof matchMedia === "function" ? matchMedia(reducedMotionQuery) : null;
  const still = () => { if (reduced?.matches || root.closest(highlightStillSelector)) request(); };
  still();
  if (reduced) {
    reduced.addEventListener("change", still);
    cleanups.push(() => reduced.removeEventListener("change", still));
  }

  return () => { alive = false; [...cleanups, ...triggers.splice(0)].forEach(cleanup => cleanup()); };
}
