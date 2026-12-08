"use client";

import { useEffect, useRef } from "react";

/**
 * Ink brush that paints behind the cursor. Original implementation: a canvas
 * fixed to the viewport that never takes pointer events.
 *
 * The stroke is opaque and dries by thinning out from the tail, so overlapping
 * segments never show. Its colour is the theme ink, or the contrast foreground
 * while the pointer is over a `.portfolio-contrast` band. Points are stored in
 * page coordinates, so the ink stays on the paper when the page scrolls.
 *
 * It only runs with a fine pointer that can hover and without reduced motion.
 */

const LIFE_MS = 620;
const MIN_WIDTH = 3.5;
const MAX_WIDTH = 13;
/** Pixels per frame at which the brush is at its thinnest. */
const FAST_SPEED = 46;
const FOLLOW = 0.34;
const MIN_STEP = 2.5;
const MAX_POINTS = 96;

/** Dry bristles beside the body: offset and width as fractions of the body width, and how long they last. */
const BRISTLES = [
  { offset: -0.82, width: 0.16, life: 0.5 },
  { offset: -0.58, width: 0.22, life: 0.72 },
  { offset: 0.6, width: 0.2, life: 0.66 },
  { offset: 0.86, width: 0.14, life: 0.44 },
] as const;

interface InkPoint {
  id: number;
  x: number;
  y: number;
  width: number;
  born: number;
  /** 0 = theme ink, 1 = contrast band foreground. */
  tone: 0 | 1;
}

/** Deterministic 0–1 value, so a bristle keeps the same gaps on every frame. */
function grain(id: number, seed: number) {
  const value = Math.sin(id * 12.9898 + seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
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

    let points: InkPoint[] = [];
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
      context.lineCap = "round";
      context.lineJoin = "round";
    };

    const clear = () => context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const draw = (now: number) => {
      frame = null;

      // The brush trails the pointer, which rounds the corners of a fast gesture.
      if (hasTarget) {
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
      }

      points = points.filter((point) => now - point.born < LIFE_MS);
      clear();

      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      for (let index = 1; index < points.length; index += 1) {
        const from = points[index - 1];
        const to = points[index];

        // A jump (pointer left and came back) is not a stroke.
        if (to.id - from.id !== 1) {
          continue;
        }

        const age = (now - to.born) / LIFE_MS;
        const wet = Math.pow(1 - age, 0.7);
        const width = to.width * wet;

        if (width < 0.4) {
          continue;
        }

        const fromX = from.x - scrollX;
        const fromY = from.y - scrollY;
        const toX = to.x - scrollX;
        const toY = to.y - scrollY;
        const length = Math.hypot(toX - fromX, toY - fromY) || 1;
        const normalX = -(toY - fromY) / length;
        const normalY = (toX - fromX) / length;

        context.strokeStyle = tones[to.tone];
        context.lineWidth = width;
        context.beginPath();
        context.moveTo(fromX, fromY);
        context.lineTo(toX, toY);
        context.stroke();

        BRISTLES.forEach((bristle, bristleIndex) => {
          // Bristles dry before the body and skip stretches, like a brush running out of ink.
          if (age > bristle.life || grain(to.id, bristleIndex) < 0.28) {
            return;
          }

          const reach = to.width * bristle.offset * (0.85 + grain(to.id, bristleIndex + 9) * 0.3);
          context.lineWidth = Math.max(0.8, to.width * bristle.width * (1 - age / bristle.life));
          context.beginPath();
          context.moveTo(fromX + normalX * reach, fromY + normalY * reach);
          context.lineTo(toX + normalX * reach, toY + normalY * reach);
          context.stroke();
        });
      }

      const settled = !hasTarget || Math.hypot(targetX - brushX, targetY - brushY) < 0.5;

      if (points.length > 0 || !settled) {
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
    };

    const handlePreferenceChange = () => {
      if (!enabled()) {
        points = [];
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

  return <canvas aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 h-full w-full" ref={canvasRef} />;
}
