"use client";

import { useEffect, useRef } from "react";

import {
  addBlot,
  BLOT_LIFE_MS,
  BLOT_MAX_RADIUS,
  blotDroplets,
  blotOpacity,
  blotOutline,
  blotTarget,
  ribbonOutline,
  STROKE_LIFE_MS,
  strokeRuns,
  WET_MS,
  type Blot,
  type InkPoint,
} from "./ink-engine";

/**
 * Ink pen that paints behind the cursor. Original implementation: a canvas
 * fixed to the viewport that never takes pointer events.
 *
 * Ink is laid wet and dries: full black with a faint bleed, then paler and
 * thinner towards the tail until it fades. Where the stroke crosses older ink
 * it darkens, as real ink does. When the pen rests, ink pools into a blot that
 * dries pale with a dark rim and fades after a few seconds. A paper grain is
 * erased out of the ink so it reads as absorbed. Points and blots live in page
 * coordinates, so ink stays on the paper when the page scrolls.
 *
 * Its colour is the theme ink, or the contrast foreground over a
 * `.portfolio-contrast` band. It only runs with a fine pointer that can hover
 * and without reduced motion.
 */

const MIN_WIDTH = 3.5;
const MAX_WIDTH = 13;
/** Pixels per frame at which the pen is at its thinnest. */
const FAST_SPEED = 46;
const FOLLOW = 0.34;
const MIN_STEP = 2.5;
const MAX_POINTS = 180;
/** Under this speed (px per frame) the pen counts as resting. */
const REST_SPEED = 0.6;
/** Rest needed before ink starts to pool. */
const POOL_DELAY_MS = 220;
/** The wet bleed around fresh ink lasts this long. */
const BLEED_MS = WET_MS + 250;
const GRAIN_SIZE = 128;
const GRAIN_ALPHA = 0.32;

function createGrain() {
  const tile = document.createElement("canvas");
  tile.width = GRAIN_SIZE;
  tile.height = GRAIN_SIZE;
  const context = tile.getContext("2d");

  if (!context) {
    return null;
  }

  const image = context.createImageData(GRAIN_SIZE, GRAIN_SIZE);

  for (let index = 0; index < image.data.length; index += 4) {
    image.data[index + 3] = Math.random() < 0.5 ? Math.floor(Math.random() * 255) : 0;
  }

  context.putImageData(image, 0, 0);

  return tile;
}

function tracePolygon(context: CanvasRenderingContext2D, outline: Array<[number, number]>, offsetX: number, offsetY: number) {
  context.beginPath();
  outline.forEach(([x, y], index) => {
    if (index === 0) {
      context.moveTo(x - offsetX, y - offsetY);
    } else {
      context.lineTo(x - offsetX, y - offsetY);
    }
  });
  context.closePath();
}

/** Closed smooth curve through the outline: quadratic segments between midpoints. */
function traceSmooth(context: CanvasRenderingContext2D, outline: Array<[number, number]>, offsetX: number, offsetY: number) {
  const mid = (a: [number, number], b: [number, number]) => [(a[0] + b[0]) / 2 - offsetX, (a[1] + b[1]) / 2 - offsetY] as const;
  const first = mid(outline[outline.length - 1], outline[0]);

  context.beginPath();
  context.moveTo(first[0], first[1]);
  outline.forEach((point, index) => {
    const next = outline[(index + 1) % outline.length];
    const [mx, my] = mid(point, next);
    context.quadraticCurveTo(point[0] - offsetX, point[1] - offsetY, mx, my);
  });
  context.closePath();
}

export function InkTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const grainTile = createGrain();
    const grainPattern = grainTile ? context.createPattern(grainTile, "repeat") : null;

    let points: InkPoint[] = [];
    let blots: Blot[] = [];
    let pool: Blot | null = null;
    let nextId = 0;
    let frame: number | null = null;
    let tones: [string, string] = ["#111111", "#f5f4ef"];
    let hasTarget = false;
    let targetX = 0;
    let targetY = 0;
    let targetTone: 0 | 1 = 0;
    let brushX = 0;
    let brushY = 0;
    let brushWidth = MAX_WIDTH;
    let restingSince: number | null = null;

    const enabled = () => finePointer.matches && !reducedMotion.matches;

    const readTones = () => {
      const styles = getComputedStyle(document.documentElement);
      tones = [
        styles.getPropertyValue("--nn-ink").trim() || "#111111",
        styles.getPropertyValue("--nn-surface-contrast-foreground").trim() || "#f5f4ef",
      ];
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.lineJoin = "round";
    };

    const clear = () => context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const releasePool = (now: number) => {
      if (pool) {
        pool.released = now;
        pool = null;
      }

      restingSince = null;
    };

    const movePen = (now: number) => {
      const previousX = brushX;
      const previousY = brushY;
      brushX += (targetX - brushX) * FOLLOW;
      brushY += (targetY - brushY) * FOLLOW;

      const speed = Math.hypot(brushX - previousX, brushY - previousY);
      const pressure = 1 - Math.min(speed / FAST_SPEED, 1);
      brushWidth += (MIN_WIDTH + (MAX_WIDTH - MIN_WIDTH) * pressure - brushWidth) * 0.2;

      const last = points[points.length - 1];

      if (!last || Math.hypot(brushX - last.x, brushY - last.y) >= MIN_STEP) {
        points.push({ id: nextId, x: brushX, y: brushY, width: brushWidth, born: now, tone: targetTone });
        nextId += 1;

        if (points.length > MAX_POINTS) {
          points.shift();
        }
      }

      // A resting pen pools ink; moving on lifts it and the pool starts to dry.
      if (speed >= REST_SPEED) {
        releasePool(now);
        return;
      }

      restingSince ??= now;
      const dwell = now - restingSince;

      if (dwell < POOL_DELAY_MS) {
        return;
      }

      if (!pool) {
        pool = { id: nextId, x: brushX, y: brushY, radius: brushWidth / 2, target: blotTarget(0), released: null, tone: targetTone };
        nextId += 1;
        blots = addBlot(blots, pool);
      }

      pool.target = blotTarget(dwell - POOL_DELAY_MS);
    };

    const paintStroke = (now: number, scrollX: number, scrollY: number) => {
      // Fresh ink bleeds a little into the paper.
      const fresh = points.filter((point) => now - point.born < BLEED_MS);

      strokeRuns(fresh, now).forEach((run) => {
        context.globalAlpha = 0.12;
        context.fillStyle = tones[run.tone];
        tracePolygon(context, ribbonOutline(run.points.map((point) => ({ ...point, width: point.width * 1.55 }))), scrollX, scrollY);
        context.fill();
      });

      const runs = strokeRuns(points, now);

      runs.forEach((run, index) => {
        context.globalAlpha = run.opacity;
        context.fillStyle = tones[run.tone];
        tracePolygon(context, ribbonOutline(run.points), scrollX, scrollY);
        context.fill();

        // Round only the head: a cap at a joint between runs would bead.
        if (index === runs.length - 1) {
          const head = run.points[run.points.length - 1];
          context.beginPath();
          context.arc(head.x - scrollX, head.y - scrollY, head.width / 2, 0, Math.PI * 2);
          context.fill();
        }
      });
    };

    const paintBlots = (now: number, scrollX: number, scrollY: number) => {
      blots.forEach((blot) => {
        blot.radius += (blot.target - blot.radius) * 0.12;

        const { body, rim } = blotOpacity(blot.released === null ? 0 : now - blot.released);
        const outline = blotOutline(blot);
        context.fillStyle = tones[blot.tone];
        context.strokeStyle = tones[blot.tone];

        context.globalAlpha = body;
        traceSmooth(context, outline, scrollX, scrollY);
        context.fill();

        // The rim sits inside the stain and fades towards the centre: a wide
        // faint band under a narrow dark one, both clipped to the outline.
        if (rim > 0) {
          context.save();
          context.clip();
          context.globalAlpha = rim * 0.45;
          context.lineWidth = blot.radius * 0.7;
          context.stroke();
          context.globalAlpha = rim;
          context.lineWidth = Math.max(1.2, blot.radius * 0.24);
          context.stroke();
          context.restore();
        }

        context.globalAlpha = Math.max(body, rim);
        blotDroplets(blot).forEach((drop) => {
          context.beginPath();
          context.arc(drop.x - scrollX, drop.y - scrollY, drop.radius, 0, Math.PI * 2);
          context.fill();
        });
      });
    };

    /** Erases a paper grain out of the ink, anchored to the page so it does not swim on scroll. */
    const paintGrain = (scrollX: number, scrollY: number) => {
      if (!grainPattern) {
        return;
      }

      grainPattern.setTransform(new DOMMatrix().translate(-(scrollX % GRAIN_SIZE), -(scrollY % GRAIN_SIZE)));
      context.globalCompositeOperation = "destination-out";
      context.globalAlpha = GRAIN_ALPHA;
      context.fillStyle = grainPattern;
      context.fillRect(0, 0, window.innerWidth, window.innerHeight);
      context.globalCompositeOperation = "source-over";
    };

    const draw = (now: number) => {
      frame = null;

      // The pen trails the pointer, which rounds the corners of a fast gesture.
      if (hasTarget) {
        movePen(now);
      }

      points = points.filter((point) => now - point.born < STROKE_LIFE_MS);
      blots = blots.filter((blot) => blot.released === null || now - blot.released < BLOT_LIFE_MS);
      clear();

      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      paintStroke(now, scrollX, scrollY);
      paintBlots(now, scrollX, scrollY);
      paintGrain(scrollX, scrollY);
      context.globalAlpha = 1;

      // Animate while anything is drying, spreading or catching up; a pen that
      // rests on a full pool with no ink left to dry lets the loop sleep.
      const penSettled = !hasTarget || Math.hypot(targetX - brushX, targetY - brushY) < 0.5;
      const pooling = pool !== null && (pool.target < BLOT_MAX_RADIUS || Math.abs(pool.target - pool.radius) > 0.05);
      const drying = blots.some((blot) => blot.released !== null || Math.abs(blot.target - blot.radius) > 0.05);
      const waitingToPool = hasTarget && pool === null && restingSince !== null;

      if (points.length > 0 || drying || pooling || waitingToPool || !penSettled) {
        frame = window.requestAnimationFrame(draw);
      }
    };

    const start = () => {
      if (frame === null) {
        frame = window.requestAnimationFrame(draw);
      }
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !enabled()) {
        return;
      }

      const x = event.clientX + window.scrollX;
      const y = event.clientY + window.scrollY;

      if (!hasTarget) {
        brushX = x;
        brushY = y;
        hasTarget = true;
      }

      targetX = x;
      targetY = y;
      targetTone = event.target instanceof Element && event.target.closest(".portfolio-contrast") ? 1 : 0;
      start();
    };

    const handleLeave = () => {
      hasTarget = false;
      releasePool(performance.now());
    };

    const handlePreferenceChange = () => {
      if (!enabled()) {
        points = [];
        blots = [];
        pool = null;
        hasTarget = false;
        clear();
      }
    };

    readTones();
    resize();

    const themeObserver = new MutationObserver(readTones);
    themeObserver.observe(document.documentElement, { attributeFilter: ["class"], attributes: true });

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("resize", resize);
    document.documentElement.addEventListener("pointerleave", handleLeave);
    finePointer.addEventListener("change", handlePreferenceChange);
    reducedMotion.addEventListener("change", handlePreferenceChange);

    return () => {
      themeObserver.disconnect();
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("resize", resize);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
      finePointer.removeEventListener("change", handlePreferenceChange);
      reducedMotion.removeEventListener("change", handlePreferenceChange);

      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  return <canvas aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] h-full w-full" ref={canvasRef} />;
}
