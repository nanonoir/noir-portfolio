import { CHARACTER_CONFIG, type SpringParams } from "./character-config";

/*
 * Pure maths of the interactive character: springs, matrices, the articulated
 * neck, blink and brow envelopes. No DOM, no React: the hook only feeds it
 * numbers and writes the strings it returns.
 */

const { deskY, headPivot, neck, head, depth, lean, eyes, blink, brow, maxStep } = CHARACTER_CONFIG;

export type Point = { x: number; y: number };
/** SVG `matrix(a b c d e f)`: x' = a·x + c·y + e, y' = b·x + d·y + f. */
export type Matrix = readonly [number, number, number, number, number, number];

export const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(t: number) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/* ---------------------------------------------------------------- springs */

export type Spring = { value: number; velocity: number };

export const REST_SPRING: Spring = { value: 0, velocity: 0 };

/** Semi-implicit Euler step; `dt` in seconds, clamped so long frames stay stable. */
export function stepSpring(spring: Spring, target: number, params: SpringParams, dt: number): Spring {
  const step = clamp(dt, 0, maxStep);
  if (step === 0) return spring;
  const velocity = spring.velocity + (params.stiffness * (target - spring.value) - params.damping * spring.velocity) * step;
  return { value: spring.value + velocity * step, velocity };
}

/* --------------------------------------------------------------- matrices */

export function multiply(m: Matrix, n: Matrix): Matrix {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

export function invert(m: Matrix): Matrix {
  const det = m[0] * m[3] - m[1] * m[2];
  if (det === 0) return IDENTITY;
  return [
    m[3] / det,
    -m[1] / det,
    -m[2] / det,
    m[0] / det,
    (m[2] * m[5] - m[3] * m[4]) / det,
    (m[1] * m[4] - m[0] * m[5]) / det,
  ];
}

export function translate(x: number, y: number): Matrix {
  return [1, 0, 0, 1, x, y];
}

export function applyMatrix(m: Matrix, x: number, y: number): Point {
  return { x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] };
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function rotation(degrees: number): Matrix {
  const cos = Math.cos(toRadians(degrees));
  const sin = Math.sin(toRadians(degrees));
  return [cos, sin, -sin, cos, 0, 0];
}

/** `m` applied around the point (px, py) instead of the origin. */
function about(m: Matrix, px: number, py: number): Matrix {
  return multiply(translate(px, py), multiply(m, translate(-px, -py)));
}

function formatNumber(value: number, decimals: number) {
  return String(Number(value.toFixed(decimals)));
}

export function matrixAttribute(m: Matrix) {
  return `matrix(${m
    .map((value, index) => formatNumber(value, index < 4 ? 5 : 3))
    .join(" ")})`;
}

/* ------------------------------------------------------------------ pose */

/** `translate(0,desk)·skewX(-lean)·scale(1,1+breath)·translate(0,-desk)`. */
export function torsoMatrix(leanDegrees: number, breath: number): Matrix {
  const skew: Matrix = [1, 0, Math.tan(toRadians(-leanDegrees)), 1, 0, 0];
  return about(multiply(skew, [1, 0, 0, 1 + breath, 0, 0]), 0, deskY);
}

/** The head hangs from the torso at its pivot, then turns and shifts. */
export function headMatrix(torso: Matrix, dx: number, dy: number, degrees: number): Matrix {
  const pivot = applyMatrix(torso, headPivot.x, headPivot.y);
  return multiply(translate(pivot.x - headPivot.x + dx, pivot.y - headPivot.y + dy), about(rotation(degrees), headPivot.x, headPivot.y));
}

/** Pointer relative to the face centre over half the viewport, clamped to [-1, 1]. */
export function normalisePointer(vx: number, vy: number, viewportWidth: number, viewportHeight: number): Point {
  return {
    x: clamp(vx / Math.max(1, viewportWidth / 2), -1, 1),
    y: clamp(vy / Math.max(1, viewportHeight / 2), -1, 1),
  };
}

/** Lean follows only wide cursor moves: smooth deadzone, then ease in to the limit. */
export function leanTarget(nx: number) {
  const magnitude = smoothstep((Math.abs(nx) - lean.deadzone) / (1 - lean.deadzone));
  return Math.sign(nx) * magnitude * lean.maxDegrees;
}

/** Pupil offset for a pointer vector from the face, in px. Same for both eyes. */
export function pupilTarget(vx: number, vy: number): Point {
  const distance = Math.hypot(vx, vy);
  if (distance === 0) return { x: 0, y: 0 };
  const reach = smoothstep(distance / eyes.reachPx);
  return { x: (vx / distance) * reach * eyes.maxX, y: (vy / distance) * reach * eyes.maxY };
}

/** Keep a springed offset inside the pupil ellipse. */
export function limitToEllipse(x: number, y: number): Point {
  const ratio = Math.hypot(x / eyes.maxX, y / eyes.maxY);
  return ratio > 1 ? { x: x / ratio, y: y / ratio } : { x, y };
}

/* ------------------------------------------------------------------ neck */

export type NeckTemplate = { segments: string[]; points: Point[]; originals: string[] };

const COORDINATE_PAIR = /(-?[\d.]+) (-?[\d.]+)/g;

/** Splits a path into its commands (kept verbatim) and its coordinate pairs. */
export function parseNeck(d: string): NeckTemplate {
  const segments: string[] = [];
  const points: Point[] = [];
  const originals: string[] = [];
  let last = 0;
  for (const match of d.matchAll(COORDINATE_PAIR)) {
    segments.push(d.slice(last, match.index));
    points.push({ x: Number(match[1]), y: Number(match[2]) });
    originals.push(`${match[1]} ${match[2]}`);
    last = match.index + match[0].length;
  }
  segments.push(d.slice(last));
  return { segments, points, originals };
}

export function isNeutral(m: Matrix) {
  return m.every((value, index) => Math.abs(value - IDENTITY[index]!) < 1e-4);
}

/**
 * Each point slides from the torso transform (at the collar) to the head
 * transform (at the chin), so the neck always joins both without a gap.
 * `joint` is T⁻¹·H because the path lives inside the torso group.
 */
export function buildNeckPath(template: NeckTemplate, joint: Matrix) {
  const span = neck.torsoY - neck.headY;
  let out = template.segments[0] ?? "";
  template.points.forEach((point, index) => {
    const weight = smoothstep((neck.torsoY - point.y) / span);
    if (weight === 0) {
      out += template.originals[index];
    } else {
      const moved = applyMatrix(joint, point.x, point.y);
      out += `${formatNumber(point.x + (moved.x - point.x) * weight, 2)} ${formatNumber(point.y + (moved.y - point.y) * weight, 2)}`;
    }
    out += template.segments[index + 1] ?? "";
  });
  return out;
}

/* ----------------------------------------------------------- blink & brow */

export function nextBlinkDelay(random: number) {
  return blink.minDelay + random * (blink.maxDelay - blink.minDelay);
}

export const BLINK_DURATION = blink.closeMs + blink.openMs;

/** 0 = open, 1 = closed, over `elapsed` ms since the blink started. */
export function blinkClosure(elapsed: number) {
  if (elapsed <= 0 || elapsed >= BLINK_DURATION) return 0;
  return elapsed < blink.closeMs ? elapsed / blink.closeMs : 1 - (elapsed - blink.closeMs) / blink.openMs;
}

/** Brows aim up while the single reaction timestamp is in the future. */
export function browTarget(now: number, reactionUntil: number) {
  return now < reactionUntil ? brow.rise : 0;
}

export function browSpringFor(target: number) {
  return target > 0 ? brow.riseSpring : brow.returnSpring;
}

/* ----------------------------------------------------------------- frame */

export type FrameInput = {
  /** Smoothed pointer vector, each in [-1, 1]. */
  lookX: number;
  lookY: number;
  leanDegrees: number;
  breath: number;
  eyeX: number;
  eyeY: number;
  /** 0 open … 1 closed. */
  blink: number;
  /** Eyebrow rise in SVG units, 0…brow.rise. */
  brow: number;
};

export const NEUTRAL_INPUT: FrameInput = { lookX: 0, lookY: 0, leanDegrees: 0, breath: 0, eyeX: 0, eyeY: 0, blink: 0, brow: 0 };

export type Frame = {
  torso: string;
  head: string;
  /** T⁻¹·H, for the neck path. */
  joint: Matrix;
  features: string;
  brows: string;
  leftPupil: string;
  rightPupil: string;
  leftEyelid: string;
  rightEyelid: string;
  pupilOpacity: string;
  eyelidOpacity: string;
};

export function computeFrame(input: FrameInput): Frame {
  const torso = torsoMatrix(input.leanDegrees, input.breath);
  const headTransform = headMatrix(torso, input.lookX * head.maxShiftX, input.lookY * head.maxShiftY, input.lookX * head.maxDegrees);
  const eye = limitToEllipse(input.eyeX, input.eyeY);
  const closure = clamp(input.blink, 0, 1);
  const scaleY = 1 - (1 - blink.closedScale) * closure;
  const pupil = (center: Point): Matrix => [1, 0, 0, scaleY, eye.x, eye.y + center.y * (1 - scaleY)];
  const lid = translate(eye.x, eye.y);

  return {
    torso: matrixAttribute(torso),
    head: matrixAttribute(headTransform),
    joint: multiply(invert(torso), headTransform),
    features: matrixAttribute(translate(input.lookX * depth.featuresX, input.lookY * depth.featuresY)),
    brows: matrixAttribute(translate(input.lookX * depth.browsX, -clamp(input.brow, 0, brow.rise))),
    leftPupil: matrixAttribute(pupil(eyes.left)),
    rightPupil: matrixAttribute(pupil(eyes.right)),
    leftEyelid: matrixAttribute(lid),
    rightEyelid: matrixAttribute(lid),
    pupilOpacity: formatNumber(1 - closure, 3),
    eyelidOpacity: formatNumber(closure, 3),
  };
}
