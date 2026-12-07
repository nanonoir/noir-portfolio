/**
 * Pure geometry of the subtle Highlight treatment: finished filled ink, its conservative local envelope and a coverage
 * region that travels over it. No React, DOM, palette or collection names, and no randomness: a collection wrapper
 * supplies the finished ink; this module only offers the neutral curve and coverage arithmetic.
 */
export interface HighlightBounds { x: number; y: number; width: number; height: number }

export interface HighlightCoverage {
  /** A region in the line's local space that covers the whole envelope at translation zero. */
  d: string;
  /** Distance, in px, the region starts to the left of its finished position; at `-travel` it covers nothing. */
  travel: number;
  /** When set, the region advances in whole blocks of this many px (a multiple of it is `travel`). */
  block?: number;
}

export interface HighlightInk {
  /** Finished filled ink in the line's local space (origin at the top left of the measured box). */
  d: string;
  /** Conservative envelope of `d` including control points, caps and an antialiasing allowance. */
  bounds: HighlightBounds;
  coverage: HighlightCoverage;
}
/** Collection generator of one line's ink; `lineIndex` is the only seed. */
export type HighlightInkShape = (width: number, height: number, lineIndex: number) => HighlightInk;

export type HighlightPoint = [number, number];
export interface HighlightStation { x: number; c: number; t: number }

/** Two decimals, never `-0`. */
export const highlightRound = (value: number) => {
  const rounded = Math.round(value * 100) / 100;
  return rounded === 0 ? 0 : rounded;
};
export const highlightClamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Smooth run through the points (quadratic midpoints): continues from the first point and ends on the last. */
export function smoothPath(points: HighlightPoint[]): string {
  if (points.length < 3) return points.slice(1).map(([x, y]) => `L${highlightRound(x)} ${highlightRound(y)}`).join("");
  return points.slice(1, -1).map(([x, y], index) => {
    const [nextX, nextY] = points[index + 2];
    const last = index === points.length - 3;
    return `Q${highlightRound(x)} ${highlightRound(y)} ${highlightRound(last ? nextX : (x + nextX) / 2)} ${highlightRound(last ? nextY : (y + nextY) / 2)}`;
  }).join("");
}

/** Control-point hull plus `pad`: a smooth path never leaves the hull of its control points. */
export function pointsEnvelope(points: HighlightPoint[], pad: number): HighlightBounds {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [left, top] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  return { x: highlightRound(left), y: highlightRound(top), width: highlightRound(Math.max(...xs) + pad - left), height: highlightRound(Math.max(...ys) + pad - top) };
}

/** A filled ribbon through stations (x, centre line, thickness) with rounded ends: pressure is geometry, not stroke. */
export function ribbonPath(stations: HighlightStation[]): { d: string; points: HighlightPoint[] } {
  const top = stations.map((s): HighlightPoint => [s.x, s.c - s.t / 2]);
  const bottom = stations.map((s): HighlightPoint => [s.x, s.c + s.t / 2]).reverse();
  const first = stations[0];
  const last = stations[stations.length - 1];
  const [right, left] = [last.t / 2, first.t / 2];
  const r = highlightRound;
  const d = `M${r(top[0][0])} ${r(top[0][1])}${smoothPath(top)}A${r(right)} ${r(right)} 0 0 1 ${r(bottom[0][0])} ${r(bottom[0][1])}${smoothPath(bottom)}A${r(left)} ${r(left)} 0 0 1 ${r(top[0][0])} ${r(top[0][1])}Z`;
  return { d, points: [...top, ...bottom, [last.x + right, last.c], [first.x - left, first.c]] };
}

/** Straight-line coverage: the leading edge samples `depths` (px beyond the right bound) evenly from top to bottom. */
export function sweepCoverage(bounds: HighlightBounds, depths: number[]): HighlightCoverage {
  const r = highlightRound;
  const [right, top, bottom, back] = [bounds.x + bounds.width, bounds.y, bounds.y + bounds.height, bounds.x - 1];
  const edge = depths.length > 1 ? depths.map((depth, index) => `L${r(right + depth)} ${r(top + (bounds.height * index) / (depths.length - 1))}`).join("") : `L${r(right + (depths[0] ?? 0))} ${r(top)}L${r(right + (depths[0] ?? 0))} ${r(bottom)}`;
  return { d: `M${r(back)} ${r(top)}${edge}L${r(back)} ${r(bottom)}Z`, travel: r(right + Math.max(0, ...depths) - bounds.x + 1) };
}

/** Broad coverage: one cubic leading edge; both handles share x, so the edge reaches exactly `lead` beyond the bound. */
export function flowCoverage(bounds: HighlightBounds, lead: number, tilt: number): HighlightCoverage {
  const r = highlightRound;
  const [right, top, bottom, back] = [bounds.x + bounds.width, bounds.y, bounds.y + bounds.height, bounds.x - 1];
  const handle = lead / 0.75;
  const d = `M${r(back)} ${r(top)}H${r(right)}C${r(right + handle)} ${r(top + bounds.height * tilt)} ${r(right + handle)} ${r(top + bounds.height * (tilt + 0.45))} ${r(right)} ${r(bottom)}H${r(back)}Z`;
  return { d, travel: r(right + lead - bounds.x + 1) };
}

/**
 * Grid coverage: a staircase leading edge of alternating `pixel` rows that advances in whole `block`s. The envelope
 * must sit on the pixel grid (a multiple of `pixel` tall).
 */
export function blockCoverage(bounds: HighlightBounds, pixel: number, block: number): HighlightCoverage {
  const [right, back] = [bounds.x + bounds.width, bounds.x - pixel];
  const rows = Math.round(bounds.height / pixel);
  let d = `M${back} ${bounds.y}`;
  for (let row = 0; row < rows; row += 1) d += `H${right + (row % 2 ? pixel : pixel * 2)}V${bounds.y + (row + 1) * pixel}`;
  return { d: `${d}H${back}Z`, travel: Math.ceil((right + pixel * 2 - bounds.x) / block) * block, block };
}
