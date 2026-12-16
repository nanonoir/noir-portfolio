import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CharacterArt } from "@/components/ui/interactive-character/character-art";
import { CHARACTER_CONFIG } from "@/components/ui/interactive-character/character-config";
import {
  applyMatrix,
  blinkClosure,
  BLINK_DURATION,
  browTarget,
  buildNeckPath,
  computeFrame,
  headMatrix,
  IDENTITY,
  invert,
  isNeutral,
  leanTarget,
  limitToEllipse,
  multiply,
  NEUTRAL_INPUT,
  nextBlinkDelay,
  normalisePointer,
  parseNeck,
  pupilTarget,
  REST_SPRING,
  stepSpring,
  torsoMatrix,
} from "@/components/ui/interactive-character/character-engine";

const { eyes, blink, brow, head, deskY } = CHARACTER_CONFIG;

const restNeck = /data-part="neck"><path d="([^"]+)"/.exec(renderToStaticMarkup(createElement(CharacterArt)))?.[1] ?? "";

describe("spring", () => {
  it("settles on its target without drifting", () => {
    let spring = REST_SPRING;
    for (let i = 0; i < 600; i += 1) spring = stepSpring(spring, 10, head.spring, 1 / 60);
    expect(spring.value).toBeCloseTo(10, 2);
    expect(Math.abs(spring.velocity)).toBeLessThan(1e-3);
  });

  it("clamps long frames so it cannot explode", () => {
    const long = stepSpring({ value: 0, velocity: 0 }, 1, eyes.spring, 5);
    const clamped = stepSpring({ value: 0, velocity: 0 }, 1, eyes.spring, 1 / 30);
    expect(long).toEqual(clamped);
    expect(stepSpring({ value: 3, velocity: 1 }, 0, eyes.spring, 0)).toEqual({ value: 3, velocity: 1 });
  });
});

describe("matrices", () => {
  it("inverts and composes", () => {
    const m = multiply(torsoMatrix(0.7, 0.004), headMatrix(IDENTITY, 4, 3, 2));
    const back = multiply(invert(m), m);
    back.forEach((value, index) => expect(value).toBeCloseTo(IDENTITY[index]!, 9));
  });

  it("keeps the desk line fixed under lean and breathing", () => {
    const torso = torsoMatrix(0.7, 0.004);
    const point = applyMatrix(torso, 300, deskY);
    expect(point.x).toBeCloseTo(300, 9);
    expect(point.y).toBeCloseTo(deskY, 9);
  });

  it("leaves the head pivot in place at rest", () => {
    const pivot = applyMatrix(headMatrix(IDENTITY, 0, 0, 0), head.maxDegrees, 0);
    expect(pivot).toEqual({ x: head.maxDegrees, y: 0 });
    expect(isNeutral(headMatrix(IDENTITY, 0, 0, 0))).toBe(true);
  });
});

describe("neck joint", () => {
  const template = parseNeck(restNeck);

  it("rebuilds the source path exactly for the neutral pose", () => {
    expect(template.points.length).toBeGreaterThan(10);
    expect(buildNeckPath(template, IDENTITY)).toBe(restNeck);
  });

  it("follows the torso at the collar and the head at the chin", () => {
    const joint = multiply(invert(torsoMatrix(0, 0)), headMatrix(IDENTITY, 10, 6, 2.5));
    const moved = parseNeck(buildNeckPath(template, joint));
    template.points.forEach((point, index) => {
      const next = moved.points[index]!;
      if (point.y >= 699) expect(next).toEqual(point);
      if (point.y <= 608) {
        const expected = applyMatrix(joint, point.x, point.y);
        expect(next.x).toBeCloseTo(expected.x, 1);
        expect(next.y).toBeCloseTo(expected.y, 1);
      }
    });
    expect(buildNeckPath(template, joint).replace(/[\d.\s-]+/g, "|")).toBe(restNeck.replace(/[\d.\s-]+/g, "|"));
  });
});

describe("pointer", () => {
  it("normalises against half the viewport and clamps", () => {
    expect(normalisePointer(360, -225, 1440, 900)).toEqual({ x: 0.5, y: -0.5 });
    expect(normalisePointer(9000, -9000, 1440, 900)).toEqual({ x: 1, y: -1 });
  });

  it("keeps pupils inside the ellipse in every direction", () => {
    for (let angle = 0; angle < 360; angle += 15) {
      const rad = (angle * Math.PI) / 180;
      const target = pupilTarget(Math.cos(rad) * 5000, Math.sin(rad) * 5000);
      expect(Math.hypot(target.x / eyes.maxX, target.y / eyes.maxY)).toBeLessThanOrEqual(1 + 1e-9);
    }
    expect(pupilTarget(0, 0)).toEqual({ x: 0, y: 0 });
    const limited = limitToEllipse(100, 100);
    expect(Math.hypot(limited.x / eyes.maxX, limited.y / eyes.maxY)).toBeCloseTo(1, 9);
  });

  it("only leans on wide moves", () => {
    expect(leanTarget(0.2)).toBe(0);
    expect(leanTarget(-0.35)).toBe(-0);
    expect(leanTarget(1)).toBeCloseTo(CHARACTER_CONFIG.lean.maxDegrees, 9);
    expect(leanTarget(-1)).toBeCloseTo(-CHARACTER_CONFIG.lean.maxDegrees, 9);
  });
});

describe("blink and brows", () => {
  it("schedules inside the configured window", () => {
    expect(nextBlinkDelay(0)).toBe(blink.minDelay);
    expect(nextBlinkDelay(1)).toBe(blink.maxDelay);
  });

  it("closes then reopens, and is open outside the blink", () => {
    expect(blinkClosure(-5)).toBe(0);
    expect(blinkClosure(blink.closeMs)).toBe(1);
    expect(blinkClosure(blink.closeMs / 2)).toBeCloseTo(0.5, 9);
    expect(blinkClosure(BLINK_DURATION)).toBe(0);
  });

  it("raises the brows only until the single reaction timestamp", () => {
    expect(browTarget(100, 550)).toBe(brow.rise);
    expect(browTarget(550, 550)).toBe(0);
  });
});

describe("frame", () => {
  it("is identity at neutral and flattens pupils when blinking", () => {
    const rest = computeFrame(NEUTRAL_INPUT);
    expect(isNeutral(rest.joint)).toBe(true);
    expect(rest.torso).toBe("matrix(1 0 0 1 0 0)");
    expect(rest.pupilOpacity).toBe("1");
    expect(rest.eyelidOpacity).toBe("0");

    const closed = computeFrame({ ...NEUTRAL_INPUT, blink: 1, eyeX: 4 });
    expect(closed.leftPupil).toBe(`matrix(1 0 0 ${blink.closedScale} 4 ${Number((eyes.left.y * (1 - blink.closedScale)).toFixed(3))})`);
    expect(closed.pupilOpacity).toBe("0");
    expect(closed.eyelidOpacity).toBe("1");
  });

  it("never lifts the brows past the limit", () => {
    expect(computeFrame({ ...NEUTRAL_INPUT, brow: 99 }).brows).toBe(`matrix(1 0 0 1 0 -${brow.rise})`);
  });
});
