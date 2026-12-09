/**
 * Pure geometry and timing for the ink trail: how ink dries, the shape of a
 * blot, and the hand-drawn ring around a focused or hovered element. Nothing
 * here touches the DOM, so the canvas component only wires events and paints.
 */

export interface InkPoint {
  id: number;
  x: number;
  y: number;
  width: number;
  born: number;
  /** 0 = theme ink, 1 = contrast band foreground. */
  tone: 0 | 1;
  /** When an element's ring absorbed this ink; it then fades out in `ABSORB_MS`. */
  absorbed?: number;
}

export interface RibbonPoint {
  x: number;
  y: number;
  width: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Blot {
  id: number;
  /** Page coordinates. */
  x: number;
  y: number;
  radius: number;
  /** Radius the pool grows towards while the pen rests. */
  target: number;
  /** When the pen lifted; null while it is still pooling. */
  released: number | null;
  tone: 0 | 1;
  absorbed?: number;
}

/** Ink an element's ring takes in fades out this fast. */
export const ABSORB_MS = 150;

/** 1 for ink nobody absorbed, then down to 0 over `ABSORB_MS`. */
export function absorbFactor(now: number, absorbed: number | undefined) {
  return absorbed === undefined ? 1 : 1 - Math.min(1, Math.max(0, (now - absorbed) / ABSORB_MS));
}

/** Ink an element's ring takes in has faded out. */
export function absorbedAway(now: number, absorbed: number | undefined) {
  return absorbed !== undefined && now - absorbed >= ABSORB_MS;
}

/** Ink stays fully wet this long before it starts to dry. */
export const WET_MS = 150;
export const STROKE_LIFE_MS = 1600;
/** Opacity dried ink settles at before it fades out. */
const DRY_OPACITY = 0.3;

export const BLOT_LIFE_MS = 7000;
export const MAX_BLOTS = 12;
export const BLOT_MIN_RADIUS = 4;
export const BLOT_MAX_RADIUS = 16;
/** Radius gained per millisecond of rest. */
const BLOT_GROWTH = 0.012;

export const RING_LIFE_MS = 900;
export const RING_PADDING = 6;
/** Draw-in speed of a ring, px per ms, and its duration bounds. */
const RING_SPEED = 2.2;
const RING_MIN_MS = 180;
const RING_MAX_MS = 450;
/** Extra length past the start, as a fraction of the perimeter: the pen overshoots. */
const RING_OVERSHOOT = 0.1;
/** Outward wobble of a ring, in px, so a large field is not more distorted than a button. */
const RING_WOBBLE = 1.4;
const RING_MAX_POINTS = 320;

/** Deterministic 0–1 value, so a shape keeps its irregularities on every frame. */
export function grain(id: number, seed: number) {
  const value = Math.sin(id * 12.9898 + seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Opacity of ink `age` ms after it was laid. Full while wet, then it dries fast
 * and slows down towards a pale dried tone, and finally fades out.
 */
export function inkOpacity(age: number, life: number) {
  if (age <= WET_MS) {
    return 1;
  }

  const t = clamp01((age - WET_MS) / (life - WET_MS));
  const drying = DRY_OPACITY + (1 - DRY_OPACITY) * Math.exp(-t * 5);

  return drying * (1 - smoothstep(0.65, 1, t));
}

/** Drying ink contracts a little as the paper absorbs it. */
export function inkWidthFactor(age: number, life: number) {
  return 1 - 0.32 * Math.pow(clamp01(age / life), 0.8);
}

/** Opacity quantised so a run of points with the same value is one path, with no beads at the joints. */
export function quantise(opacity: number, steps = 24) {
  return Math.round(clamp01(opacity) * steps) / steps;
}

/**
 * Splits a trail into runs of contiguous points that share a quantised
 * opacity. Each run starts at the previous run's last point so they join; a
 * jump in ids (pointer left and came back) starts a fresh stroke.
 */
export function strokeRuns(points: InkPoint[], now: number, life = STROKE_LIFE_MS) {
  const runs: Array<{ opacity: number; tone: 0 | 1; points: RibbonPoint[] }> = [];
  let current: (typeof runs)[number] | null = null;

  points.forEach((point, index) => {
    const age = now - point.born;
    const opacity = quantise(inkOpacity(age, life) * absorbFactor(now, point.absorbed));
    const ribbon = {
      x: point.x,
      y: point.y,
      // Uneven absorption roughens the edge of the stroke.
      width: point.width * inkWidthFactor(age, life) * (0.88 + grain(point.id, 3) * 0.24),
    };
    const previous = points[index - 1];
    const joined = previous !== undefined && point.id - previous.id === 1;

    if (current && joined && current.opacity === opacity && current.tone === point.tone) {
      current.points.push(ribbon);
      return;
    }

    const prefix = current && joined ? [current.points[current.points.length - 1]] : [];
    current = { opacity, tone: point.tone, points: [...prefix, ribbon] };
    runs.push(current);
  });

  return runs.filter((run) => run.opacity > 0 && run.points.length > 1);
}

/**
 * Outline of a variable-width stroke: the left edge forwards and the right edge
 * back. Filled as one path, so it never darkens where it crosses itself.
 */
export function ribbonOutline(points: RibbonPoint[]) {
  const left: Array<[number, number]> = [];
  const right: Array<[number, number]> = [];

  points.forEach((point, index) => {
    const before = points[Math.max(0, index - 1)];
    const after = points[Math.min(points.length - 1, index + 1)];
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    const length = Math.hypot(dx, dy) || 1;
    const half = point.width / 2;
    const normalX = (-dy / length) * half;
    const normalY = (dx / length) * half;

    left.push([point.x + normalX, point.y + normalY]);
    right.push([point.x - normalX, point.y - normalY]);
  });

  return [...left, ...right.reverse()];
}

/** Radius a pool reaches after the pen has rested `dwell` ms. */
export function blotTarget(dwell: number) {
  return Math.min(BLOT_MAX_RADIUS, BLOT_MIN_RADIUS + dwell * BLOT_GROWTH);
}

/**
 * Opacity of a blot's body and of its rim. Wet ink is dark and even; as it
 * dries the pigment migrates to the edge, so the centre pales and the rim stays
 * dark, then everything fades.
 */
export function blotOpacity(age: number) {
  if (age <= 0) {
    return { body: 0.92, rim: 0 };
  }

  const t = clamp01(age / BLOT_LIFE_MS);
  const fade = 1 - smoothstep(0.6, 1, t);
  const drying = smoothstep(0, 0.18, t);

  return {
    body: (0.92 - 0.6 * drying) * fade,
    rim: 0.62 * drying * fade,
  };
}

/** Irregular blot outline: radial points with deterministic bumps. */
export function blotOutline(blot: Pick<Blot, "id" | "x" | "y" | "radius">, count = 18) {
  // A couple of broad lobes plus fine bumps: ink spreads unevenly along the paper fibre.
  const lobes = 2 + Math.floor(grain(blot.id, 30) * 2);
  const phase = grain(blot.id, 31) * Math.PI * 2;

  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const bump = 0.82 + grain(blot.id, index) * 0.24 + Math.sin(angle * lobes + phase) * 0.14;

    return [blot.x + Math.cos(angle) * blot.radius * bump, blot.y + Math.sin(angle) * blot.radius * bump] as [number, number];
  });
}

/** Small satellite drops thrown off a blot. */
export function blotDroplets(blot: Pick<Blot, "id" | "x" | "y" | "radius">) {
  const count = 1 + Math.floor(grain(blot.id, 40) * 3);

  return Array.from({ length: count }, (_, index) => {
    const angle = grain(blot.id, 50 + index) * Math.PI * 2;
    const distance = blot.radius * (1.3 + grain(blot.id, 60 + index) * 0.6);

    return {
      x: blot.x + Math.cos(angle) * distance,
      y: blot.y + Math.sin(angle) * distance,
      radius: Math.max(0.8, blot.radius * (0.08 + grain(blot.id, 70 + index) * 0.1)),
    };
  });
}

/** Adds a blot and drops the oldest beyond the cap. */
export function addBlot(blots: Blot[], blot: Blot, max = MAX_BLOTS) {
  const next = [...blots, blot];

  return next.length > max ? next.slice(next.length - max) : next;
}

function ringRadius(rect: Rect) {
  return Math.min(12, rect.height / 2, rect.width / 2);
}

/** Perimeter of the padded rounded rectangle a ring follows. */
export function ringPerimeter(rect: Rect, padding = RING_PADDING) {
  const width = rect.width + padding * 2;
  const height = rect.height + padding * 2;
  const radius = ringRadius({ ...rect, width, height });

  return 2 * (width + height) - 8 * radius + 2 * Math.PI * radius;
}

/** How long a ring takes to draw in: constant speed, within bounds. */
export function ringDuration(rect: Rect) {
  return Math.min(RING_MAX_MS, Math.max(RING_MIN_MS, ringPerimeter(rect) / RING_SPEED));
}

/** Point at distance `s` along a rounded rectangle, clockwise from the top-left corner's end. */
function roundedRectPoint(x: number, y: number, width: number, height: number, radius: number, s: number) {
  const straightTop = width - 2 * radius;
  const straightSide = height - 2 * radius;
  const arc = (Math.PI / 2) * radius;
  const segments: Array<[number, (d: number) => [number, number]]> = [
    [straightTop, (d) => [x + radius + d, y]],
    [arc, (d) => corner(x + width - radius, y + radius, -Math.PI / 2, d)],
    [straightSide, (d) => [x + width, y + radius + d]],
    [arc, (d) => corner(x + width - radius, y + height - radius, 0, d)],
    [straightTop, (d) => [x + width - radius - d, y + height]],
    [arc, (d) => corner(x + radius, y + height - radius, Math.PI / 2, d)],
    [straightSide, (d) => [x, y + height - radius - d]],
    [arc, (d) => corner(x + radius, y + radius, Math.PI, d)],
  ];

  function corner(cx: number, cy: number, start: number, d: number): [number, number] {
    const angle = start + (radius > 0 ? d / radius : 0);

    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  }

  let remaining = s;

  for (const [length, at] of segments) {
    if (remaining <= length) {
      return at(remaining);
    }

    remaining -= length;
  }

  return segments[0][1](0);
}

/**
 * Where along a ring (0–1 of its perimeter, clockwise from the top-left
 * corner's end) the pen would touch it coming from `point`: the nearest spot.
 */
export function ringStart(rect: Rect, point: { x: number; y: number }, padding = RING_PADDING) {
  const width = rect.width + padding * 2;
  const height = rect.height + padding * 2;
  const x = rect.x - padding;
  const y = rect.y - padding;
  const radius = ringRadius({ x, y, width, height });
  const perimeter = ringPerimeter(rect, padding);
  const samples = 96;
  let best = 0;
  let bestDistance = Infinity;

  for (let index = 0; index < samples; index += 1) {
    const [px, py] = roundedRectPoint(x, y, width, height, radius, (index / samples) * perimeter);
    const distance = Math.hypot(px - point.x, py - point.y);

    if (distance < bestDistance) {
      bestDistance = distance;
      best = index / samples;
    }
  }

  return best;
}

/**
 * Hand-drawn ring around `rect` (viewport or page coordinates alike). It
 * starts at `start` (0–1 of the perimeter, see `ringStart`), runs clockwise,
 * wobbles outward by a fixed amount and overshoots its start drifting
 * outwards, like a marker circling a word. `progress` (0–1) is how much of it
 * is drawn. Width follows pen pressure: light at the start, full in the
 * middle, lifting at the end.
 */
export function ringPoints(rect: Rect, seed: number, progress = 1, start = 0, padding = RING_PADDING): RibbonPoint[] {
  const width = rect.width + padding * 2;
  const height = rect.height + padding * 2;
  const x = rect.x - padding;
  const y = rect.y - padding;
  const radius = ringRadius({ x, y, width, height });
  const perimeter = ringPerimeter(rect, padding);
  const total = perimeter * (1 + RING_OVERSHOOT);
  const count = Math.min(RING_MAX_POINTS, Math.max(24, Math.ceil(total / 4)));
  const drawn = Math.max(2, Math.ceil(count * clamp01(progress)));
  const centreX = x + width / 2;
  const centreY = y + height / 2;
  const phaseA = grain(seed, 1) * Math.PI * 2;
  const phaseB = grain(seed, 2) * Math.PI * 2;
  const points: RibbonPoint[] = [];

  for (let index = 0; index < drawn; index += 1) {
    const t = index / (count - 1);
    const s = (start * perimeter + t * total) % perimeter;
    const [px, py] = roundedRectPoint(x, y, width, height, radius, s);
    const dx = px - centreX;
    const dy = py - centreY;
    const length = Math.hypot(dx, dy) || 1;
    const lap = t * (1 + RING_OVERSHOOT);
    const drift = lap > 1 ? (lap - 1) * 30 : 0;
    const wobble = RING_WOBBLE * (Math.sin(t * Math.PI * 6 + phaseA) * 0.6 + Math.sin(t * Math.PI * 14 + phaseB) * 0.4) + drift;
    const pressure = smoothstep(0, 0.06, t) * (1 - smoothstep(0.9, 1, t) * 0.7);

    points.push({
      x: px + (dx / length) * wobble,
      y: py + (dy / length) * wobble,
      width: 0.9 + 1.9 * pressure,
    });
  }

  return points;
}
