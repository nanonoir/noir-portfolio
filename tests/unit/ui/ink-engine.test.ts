import { describe, expect, it } from "vitest";

import {
  ABSORB_MS,
  absorbedAway,
  absorbFactor,
  addBlot,
  BLOT_LIFE_MS,
  BLOT_MAX_RADIUS,
  BLOT_MIN_RADIUS,
  blotOpacity,
  blotOutline,
  blotTarget,
  inkOpacity,
  ribbonOutline,
  ringDuration,
  ringPerimeter,
  ringPoints,
  ringStart,
  STROKE_LIFE_MS,
  strokeRuns,
  WET_MS,
  type Blot,
  type InkPoint,
} from "@/components/ui/ink-trail/ink-engine";

const point = (id: number, born: number): InkPoint => ({ id, x: id * 4, y: 0, width: 10, born, tone: 0 });

describe("ink drying", () => {
  it("stays fully wet, then never darkens again as it ages", () => {
    expect(inkOpacity(0, STROKE_LIFE_MS)).toBe(1);
    expect(inkOpacity(WET_MS, STROKE_LIFE_MS)).toBe(1);

    let previous = 1;

    for (let age = WET_MS; age <= STROKE_LIFE_MS; age += 25) {
      const opacity = inkOpacity(age, STROKE_LIFE_MS);
      expect(opacity).toBeLessThanOrEqual(previous + 1e-9);
      previous = opacity;
    }

    expect(inkOpacity(STROKE_LIFE_MS, STROKE_LIFE_MS)).toBe(0);
  });

  it("dries fast first and lingers pale before fading", () => {
    const early = inkOpacity(WET_MS + 250, STROKE_LIFE_MS);
    const middle = inkOpacity(STROKE_LIFE_MS * 0.55, STROKE_LIFE_MS);

    expect(early).toBeLessThan(0.7);
    expect(middle).toBeGreaterThan(0.25);
  });
});

describe("stroke runs", () => {
  it("joins consecutive runs through a shared point and splits on a pointer jump", () => {
    const now = 1000;
    const points = [0, 1, 2, 3].map((id) => point(id, now - id * 10)).concat([point(10, now), point(11, now)]);
    const runs = strokeRuns(points, now);

    expect(runs.length).toBeGreaterThanOrEqual(2);
    // The jump from id 3 to 10 is never bridged.
    runs.forEach((run) => {
      const xs = run.points.map((p) => p.x);
      expect(xs.some((x) => x <= 12) && xs.some((x) => x >= 40)).toBe(false);
    });
  });

  it("outlines a ribbon with both edges", () => {
    const outline = ribbonOutline([
      { x: 0, y: 0, width: 4 },
      { x: 10, y: 0, width: 4 },
    ]);

    expect(outline).toEqual([
      [0, 2],
      [10, 2],
      [10, -2],
      [0, -2],
    ]);
  });
});

describe("blots", () => {
  it("grows with rest up to a maximum", () => {
    expect(blotTarget(0)).toBe(BLOT_MIN_RADIUS);
    expect(blotTarget(100_000)).toBe(BLOT_MAX_RADIUS);
  });

  it("dries pale with a darker rim, then disappears", () => {
    const wet = blotOpacity(0);
    const dried = blotOpacity(BLOT_LIFE_MS * 0.4);

    expect(wet.rim).toBe(0);
    expect(dried.body).toBeLessThan(wet.body);
    expect(dried.rim).toBeGreaterThan(dried.body);
    expect(blotOpacity(BLOT_LIFE_MS)).toEqual({ body: 0, rim: 0 });
  });

  it("keeps the same irregular outline on every frame", () => {
    const blot = { id: 7, x: 0, y: 0, radius: 10 };

    expect(blotOutline(blot)).toEqual(blotOutline(blot));
  });

  it("caps the number of blots, dropping the oldest", () => {
    const blot = (id: number): Blot => ({ id, x: 0, y: 0, radius: 4, target: 4, released: null, tone: 0 });
    const blots = [1, 2, 3].reduce<Blot[]>((all, id) => addBlot(all, blot(id), 2), []);

    expect(blots.map((b) => b.id)).toEqual([2, 3]);
  });
});

describe("rings", () => {
  const button = { x: 100, y: 100, width: 120, height: 40 };
  const textarea = { x: 0, y: 0, width: 640, height: 220 };

  it("draws in at constant speed within bounds", () => {
    expect(ringDuration(button)).toBeGreaterThanOrEqual(180);
    expect(ringDuration(textarea)).toBe(450);
  });

  it("surrounds the element and overshoots its start", () => {
    const points = ringPoints(button, 3);
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);

    expect(Math.min(...xs)).toBeLessThan(button.x);
    expect(Math.max(...xs)).toBeGreaterThan(button.x + button.width);
    expect(Math.min(...ys)).toBeLessThan(button.y);
    expect(Math.max(...ys)).toBeGreaterThan(button.y + button.height);

    const length = points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);
    expect(length).toBeGreaterThan(ringPerimeter(button));
  });

  it("wobbles by the same amount on a field as on a button", () => {
    const offset = (rect: typeof button) =>
      Math.max(...ringPoints(rect, 3, 0.9).map((p) => Math.max(rect.x - p.x, p.x - rect.x - rect.width, rect.y - p.y, p.y - rect.y - rect.height)));

    expect(Math.abs(offset(textarea) - offset(button))).toBeLessThan(2);
  });

  it("draws only the requested part", () => {
    expect(ringPoints(button, 3, 0.25).length).toBeLessThan(ringPoints(button, 3, 1).length / 2);
  });

  it("starts where the pen comes in", () => {
    const from = { x: button.x + button.width + 40, y: button.y + button.height / 2 };
    const [first] = ringPoints(button, 3, 1, ringStart(button, from));

    // The first point lies on the right side, close to the pen.
    expect(first.x).toBeGreaterThan(button.x + button.width);
    expect(Math.abs(first.y - from.y)).toBeLessThan(12);
  });
});

describe("absorption", () => {
  it("fades absorbed ink out quickly and leaves other ink alone", () => {
    expect(absorbFactor(500, undefined)).toBe(1);
    expect(absorbFactor(500, 500)).toBe(1);
    expect(absorbFactor(500 + ABSORB_MS / 2, 500)).toBeCloseTo(0.5);
    expect(absorbedAway(500 + ABSORB_MS, 500)).toBe(true);
    expect(absorbedAway(500 + ABSORB_MS, undefined)).toBe(false);
  });

  it("drops fully absorbed ink from the stroke", () => {
    const now = 1000;
    const points = [0, 1, 2].map((id) => ({ ...point(id, now), absorbed: now - ABSORB_MS }));

    expect(strokeRuns(points, now)).toEqual([]);
  });
});
