import { highlightStillSelector } from "./mui-highlight-lines";

/** First entry of a computed `<time>` list (`"1.2s"`, `"700ms, 0s"`) in ms; 0 when absent or unusable. */
export function highlightTime(value: string): number {
  const match = /^\s*(-?[\d.]+)(ms|s)\b/.exec(value);
  if (!match) return 0;
  const amount = Number.parseFloat(match[1]) * (match[2] === "s" ? 1000 : 1);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

/**
 * Transform keyframes of one coverage region. Smooth coverage is two poses. Block coverage holds whole-block
 * positions at evenly spaced offsets (each `steps(1, end)`), so any easing applied to the whole effect bends time but
 * never leaves the grid. At most `limit` keyframes: a longer line advances several blocks per keyframe.
 */
export function highlightKeyframes(travel: number, block = 0, limit = 256): Keyframe[] {
  if (!(block > 0)) return [{ transform: `translateX(${-travel}px)` }, { transform: "translateX(0px)" }];
  const blocks = Math.max(1, Math.round(travel / block));
  const stride = Math.max(1, Math.ceil(blocks / limit));
  const positions: number[] = [];
  for (let position = 0; position < blocks; position += stride) positions.push(position);
  positions.push(blocks);
  return positions.map((position, index) => ({
    offset: position / blocks,
    transform: `translateX(${-(blocks - position) * block}px)`,
    ...(index < positions.length - 1 ? { easing: "steps(1, end)" } : {}),
  }));
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/**
 * Plays every `[data-coverage]` region of one subtle highlight with native Web Animations, reading its resolved
 * duration, delay and timing function from CSS (`highlight.css`), never from a copy in script. Calls `onSettle` once
 * when the finished coverage should replace the travel: after every region finished, at once when there is nothing to
 * travel (reduced motion, `[data-interaction="none"]`, zero duration, no Web Animations), or when reduced motion or
 * `data-interaction="none"` turns on mid-run. Cancelled or rejected handles never count as success, and paused handles
 * are left alone. The caller commits the final state and then calls the returned cleanup, which cancels the handles,
 * so the finished ink is in the DOM before the travel is released.
 */
export function playHighlightCoverage(root: Element, overlay: Element, onSettle: () => void): () => void {
  const regions = [...overlay.querySelectorAll<SVGElement>("[data-coverage]")];
  // Empty geometry has nothing to finish: it never settles a run.
  if (!regions.length) return () => {};

  const timings = regions.map(region => {
    const style = getComputedStyle(region);
    return { region, duration: highlightTime(style.transitionDuration), delay: highlightTime(style.transitionDelay), easing: style.transitionTimingFunction || "linear" };
  });
  const reduced = typeof matchMedia === "function" ? matchMedia(reducedMotionQuery) : null;
  const still = () => Boolean(reduced?.matches) || root.closest(highlightStillSelector) !== null;
  if (still() || timings.every(({ duration }) => duration <= 0) || typeof regions[0].animate !== "function") {
    onSettle();
    return () => {};
  }

  let live = true;
  const handles: Animation[] = [];
  const cleanups: (() => void)[] = [];
  const stop = () => { live = false; cleanups.splice(0).forEach(cleanup => cleanup()); };
  const settle = () => { if (!live) return; stop(); onSettle(); };
  const cancel = () => { stop(); for (const handle of handles.splice(0)) { try { handle.cancel(); } catch { /* already gone */ } } };

  try {
    for (const { region, duration, delay, easing } of timings) {
      const travel = Number(region.dataset.travel);
      const block = Number(region.dataset.block) || 0;
      handles.push(region.animate(highlightKeyframes(travel, block), { duration, delay, easing, fill: "both" }));
    }
  } catch {
    // An unusable resolved value (for example an easing the engine rejects): show the finished ink instead.
    cancel();
    onSettle();
    return () => {};
  }

  void Promise.all(handles.map(handle => handle.finished)).then(settle, () => { /* cancelled: invalidation, never success */ });

  if (reduced) {
    const change = () => { if (still()) settle(); };
    reduced.addEventListener("change", change);
    cleanups.push(() => reduced.removeEventListener("change", change));
  }
  if (typeof MutationObserver === "function") {
    const observer = new MutationObserver(() => { if (still()) settle(); });
    observer.observe(root.ownerDocument.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-interaction"] });
    cleanups.push(() => observer.disconnect());
  }
  return cancel;
}
