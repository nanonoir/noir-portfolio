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
  absorbedAway,
  absorbFactor,
  inkOpacity,
  quantise,
  ribbonOutline,
  RING_LIFE_MS,
  ringDuration,
  RING_PADDING,
  ringPoints,
  ringStart,
  STROKE_LIFE_MS,
  strokeRuns,
  WET_MS,
  type Blot,
  type InkPoint,
  type Rect,
} from "./ink-engine";

/**
 * Ink pen that paints behind the cursor. Original implementation: two canvases
 * fixed to the viewport that never take pointer events. The pen's ink sits on
 * a canvas under the page content, so text always reads over it and opaque
 * surfaces (cards, scraps, dark sections) lie on top of it like paper on a
 * table. The rings sit on a canvas above everything, navbar and modals
 * included, so a focus indicator is never covered.
 *
 * Ink is laid wet and dries: full black with a faint bleed, then paler and
 * thinner towards the tail until it fades. Where the stroke crosses older ink
 * it darkens, as real ink does. When the pen rests, ink pools into a blot that
 * dries pale with a dark rim and fades after a few seconds. A paper grain is
 * erased out of the ink so it reads as absorbed. Points and blots live in page
 * coordinates, so ink stays on the paper when the page scrolls.
 *
 * Hovering an interactive element lifts the pen so ink does not pool over
 * controls and a fresh stroke starts on the way out. Elements opted in with
 * `data-ink-ring` turn the stroke into a hand-drawn ring that circles them
 * starting where the pen came in; it stays wet while the pointer is on it and
 * dries once it leaves.
 *
 * Keyboard focus (`:focus-visible`) gets the same ring on `data-ink-ring`
 * elements on any device: the ring stays wet while the element has focus, and
 * non-opted controls keep their native CSS `:focus-visible` outline. With
 * reduced motion the ring appears whole instead of drawing in. One element
 * never gets two rings when it is hovered and focused at once.
 *
 * Its colour is the theme ink or the contrast foreground, whichever is closer
 * to the text colour of the surface underneath. The pen and the hover rings only run with a fine
 * pointer that can hover and without reduced motion.
 */

/** Interactive elements the pen lifts over. Checkboxes and radios defer to their label when they have one. */
const INTERACTIVE = [
  "a[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "summary",
  "label:has(input)",
  "[role='button']",
  "[role='link']",
  "[role='tab']",
  "[role='checkbox']",
  "[role='radio']",
  "[role='switch']",
  "[role='menuitem']",
  "[role='option']",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

type RingReason = "hover" | "focus";

/** Opt-in attribute for elements that receive the hand-drawn hover/focus ring. */
const RING_ATTRIBUTE = "data-ink-ring";

/** Marks an element whose keyboard focus the canvas draws; `theme.css` hides its outline colour. */
const FOCUS_ATTRIBUTE = "data-ink-focus";

function allowsInkRing(element: Element | null): element is Element {
  return element !== null && element.hasAttribute(RING_ATTRIBUTE);
}

interface Ring {
  element: Element;
  seed: number;
  born: number;
  /** Draw-in time; 0 draws it whole at once. */
  duration: number;
  released: number | null;
  reasons: Set<RingReason>;
  /** Last known box, in page coordinates, kept once the element is gone. */
  rect: Rect;
  /** Where along its perimeter the ring starts (0–1): where the pen came in. */
  start: number;
}

function interactiveTarget(node: EventTarget | null) {
  if (!(node instanceof Element)) {
    return null;
  }

  const hit = node.closest(INTERACTIVE);

  if (!hit || hit.matches(":disabled, [aria-disabled='true']")) {
    return null;
  }

  return hit.matches("input[type='checkbox'], input[type='radio']") ? (hit.closest("label") ?? hit) : hit;
}

function pageRect(element: Element): Rect | null {
  const box = element.getBoundingClientRect();

  if (box.width === 0 && box.height === 0) {
    return null;
  }

  return { x: box.left + window.scrollX, y: box.top + window.scrollY, width: box.width, height: box.height };
}

function easeOut(value: number) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, value)), 3);
}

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
  const ringCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const ringCanvas = ringCanvasRef.current;
    const ringContext = ringCanvas?.getContext("2d");

    if (!canvas || !context || !ringCanvas || !ringContext) {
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
    let rings: Ring[] = [];
    let hovered: Element | null = null;
    let pointerX = 0;
    let pointerY = 0;

    const enabled = () => finePointer.matches && !reducedMotion.matches;

    // Computed colours may come back in any CSS syntax (oklch, color-mix…), so
    // luminance is read by painting the colour into a 1px probe.
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const luminanceCache = new Map<string, number>();
    let toneLuminance: [number, number] = [0, 1];
    let toneCache = new WeakMap<Element, 0 | 1>();

    const luminance = (color: string) => {
      const cached = luminanceCache.get(color);

      if (cached !== undefined || !probe) {
        return cached ?? 0;
      }

      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = "#000";
      probe.fillStyle = color;
      probe.fillRect(0, 0, 1, 1);
      const [red, green, blue] = probe.getImageData(0, 0, 1, 1).data;
      const value = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
      luminanceCache.set(color, value);

      return value;
    };

    /**
     * Ink takes the tone closest to the text colour of the surface it lies on,
     * so it reads on any paper: contrast sections, dark scraps, either theme.
     */
    const toneFor = (element: Element | null): 0 | 1 => {
      if (!element) {
        return 0;
      }

      const cached = toneCache.get(element);

      if (cached !== undefined) {
        return cached;
      }

      const text = luminance(getComputedStyle(element).color);
      const tone = Math.abs(text - toneLuminance[0]) <= Math.abs(text - toneLuminance[1]) ? 0 : 1;
      toneCache.set(element, tone);

      return tone;
    };

    const readTones = () => {
      const styles = getComputedStyle(document.documentElement);
      const ink = styles.getPropertyValue("--nn-ink").trim() || "#111111";
      const contrast = styles.getPropertyValue("--nn-surface-contrast-foreground").trim() || "#f5f4ef";
      const opposite = luminance(ink) > 0.5 ? "#111111" : "#f5f4ef";
      tones = [ink, Math.abs(luminance(ink) - luminance(contrast)) > 0.3 ? contrast : opposite];
      toneLuminance = [luminance(tones[0]), luminance(tones[1])];
      toneCache = new WeakMap();
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);

      [canvas, ringCanvas].forEach((target) => {
        target.width = Math.round(window.innerWidth * ratio);
        target.height = Math.round(window.innerHeight * ratio);
      });
      [context, ringContext].forEach((target) => {
        target.setTransform(ratio, 0, 0, ratio, 0, 0);
        target.lineJoin = "round";
      });
    };

    const clear = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ringContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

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

      // Over an interactive element the pen is lifted: the ring is the stroke.
      if (hovered === null && (!last || Math.hypot(brushX - last.x, brushY - last.y) >= MIN_STEP)) {
        points.push({ id: nextId, x: brushX, y: brushY, width: brushWidth, born: now, tone: targetTone });
        nextId += 1;

        if (points.length > MAX_POINTS) {
          points.shift();
        }
      }

      // A resting pen pools ink; moving on lifts it and the pool starts to dry.
      // A lifted pen does not pool either.
      if (speed >= REST_SPEED || hovered !== null) {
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

        const opacity = blotOpacity(blot.released === null ? 0 : now - blot.released);
        const absorb = absorbFactor(now, blot.absorbed);
        const body = opacity.body * absorb;
        const rim = opacity.rim * absorb;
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

    /** `from`: page point the pen comes from, where the ring starts. */
    const engage = (element: Element, reason: RingReason, from?: { x: number; y: number }) => {
      if (!allowsInkRing(element)) {
        return;
      }

      const existing = rings.find((ring) => ring.element === element);

      if (existing) {
        existing.reasons.add(reason);
        existing.released = null;
      } else {
        const rect = pageRect(element);

        // Nothing to circle: the native outline stays in charge.
        if (!rect) {
          return;
        }

        rings.push({
          element,
          seed: nextId,
          born: performance.now(),
          duration: reducedMotion.matches ? 0 : ringDuration(rect),
          released: null,
          reasons: new Set([reason]),
          rect,
          start: from ? ringStart(rect, from) : 0,
        });
        nextId += 1;
      }

      if (reason === "focus") {
        element.setAttribute(FOCUS_ATTRIBUTE, "");
      }

      start();
    };

    const disengage = (element: Element, reason: RingReason) => {
      const ring = rings.find((candidate) => candidate.element === element);

      if (reason === "focus") {
        element.removeAttribute(FOCUS_ATTRIBUTE);
      }

      if (!ring) {
        return;
      }

      ring.reasons.delete(reason);

      if (ring.reasons.size === 0 && ring.released === null) {
        ring.released = performance.now();
        start();
      }
    };

    const updateHover = (element: Element | null) => {
      if (element === hovered) {
        return;
      }

      if (hovered) {
        disengage(hovered, "hover");
      }

      hovered = element;

      if (element) {
        // The stroke that comes out on the other side is a new one, even when
        // the element lifts the pen without drawing a ring.
        nextId += 1;

        if (allowsInkRing(element)) {
          absorb(element);
          engage(element, "hover", { x: brushX, y: brushY });
        }
      }
    };

    /** Ink already lying over the element fades into its ring. */
    const absorb = (element: Element) => {
      const rect = pageRect(element);

      if (!rect) {
        return;
      }

      const now = performance.now();
      const inside = (x: number, y: number, margin: number) =>
        x >= rect.x - margin && x <= rect.x + rect.width + margin && y >= rect.y - margin && y <= rect.y + rect.height + margin;

      points.forEach((point) => {
        if (point.absorbed === undefined && inside(point.x, point.y, RING_PADDING + point.width / 2)) {
          point.absorbed = now;
        }
      });
      blots.forEach((blot) => {
        if (blot.absorbed === undefined && inside(blot.x, blot.y, RING_PADDING + blot.radius)) {
          blot.absorbed = now;
        }
      });
    };

    const paintRings = (now: number, scrollX: number, scrollY: number) => {
      rings.forEach((ring) => {
        // Follow the element while it is on the page; a gone element keeps its last box.
        const rect = ring.element.isConnected ? pageRect(ring.element) : null;

        if (rect) {
          ring.rect = rect;
        }

        const progress = ring.duration === 0 ? 1 : easeOut((now - ring.born) / ring.duration);
        const opacity = ring.released === null ? 1 : quantise(inkOpacity(now - ring.released, RING_LIFE_MS));

        if (opacity <= 0) {
          return;
        }

        // The ring lies on the surface around the element, not on the element.
        const tone = toneFor(ring.element.parentElement ?? ring.element);
        ringContext.globalAlpha = opacity;
        ringContext.fillStyle = tones[tone];
        tracePolygon(ringContext, ribbonOutline(ringPoints(ring.rect, ring.seed, progress, ring.start)), scrollX, scrollY);
        ringContext.fill();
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

      points = points.filter((point) => now - point.born < STROKE_LIFE_MS && !absorbedAway(now, point.absorbed));
      blots = blots.filter(
        (blot) => (blot.released === null || now - blot.released < BLOT_LIFE_MS) && !absorbedAway(now, blot.absorbed),
      );
      rings.forEach((ring) => {
        if (ring.released === null && !ring.element.isConnected) {
          ring.released = now;
          ring.reasons.clear();
          ring.element.removeAttribute(FOCUS_ATTRIBUTE);
          if (hovered === ring.element) {
            hovered = null;
          }
        }
      });
      rings = rings.filter((ring) => ring.released === null || now - ring.released < RING_LIFE_MS);
      clear();

      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      paintStroke(now, scrollX, scrollY);
      paintBlots(now, scrollX, scrollY);
      paintGrain(scrollX, scrollY);
      // Rings live on their own canvas, above the page and without grain: an indicator stays crisp.
      paintRings(now, scrollX, scrollY);
      context.globalAlpha = 1;
      ringContext.globalAlpha = 1;

      // Animate while anything is drying, spreading or catching up; a pen that
      // rests on a full pool with no ink left to dry lets the loop sleep.
      const penSettled = !hasTarget || Math.hypot(targetX - brushX, targetY - brushY) < 0.5;
      const pooling = pool !== null && (pool.target < BLOT_MAX_RADIUS || Math.abs(pool.target - pool.radius) > 0.05);
      const drying = blots.some(
        (blot) => blot.released !== null || blot.absorbed !== undefined || Math.abs(blot.target - blot.radius) > 0.05,
      );
      const waitingToPool = hasTarget && pool === null && restingSince !== null;
      // A ring that is fully drawn and wet only needs a frame when the page
      // scrolls or resizes, which restart the loop.
      const ringsMoving = rings.some((ring) => ring.released !== null || now - ring.born < ring.duration);

      if (points.length > 0 || drying || pooling || waitingToPool || !penSettled || ringsMoving) {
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
      pointerX = event.clientX;
      pointerY = event.clientY;
      targetTone = toneFor(event.target instanceof Element ? event.target : null);
      updateHover(interactiveTarget(event.target));
      start();
    };

    const handleLeave = () => {
      hasTarget = false;
      releasePool(performance.now());
      updateHover(null);
    };

    // Scrolling moves the page under a still pointer: re-read what it is over
    // and redraw rings at their new place. Captured, so inner scrollers count.
    const handleScroll = () => {
      if (hasTarget && enabled()) {
        updateHover(interactiveTarget(document.elementFromPoint(pointerX, pointerY)));
      }

      if (rings.length > 0 || points.length > 0 || blots.length > 0) {
        start();
      }
    };

    const handlePreferenceChange = () => {
      if (!enabled()) {
        points = [];
        blots = [];
        pool = null;
        hasTarget = false;
        updateHover(null);
        rings = rings.filter((ring) => ring.released === null);
        clear();
        start();
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      const element = event.target;

      if (element instanceof Element && element !== document.body && allowsInkRing(element) && element.matches(":focus-visible")) {
        engage(element, "focus");
      }
    };

    const handleFocusOut = (event: FocusEvent) => {
      if (event.target instanceof Element) {
        disengage(event.target, "focus");
      }
    };

    // A resize clears the canvas and a theme change recolours the ink: repaint.
    const handleResize = () => {
      resize();
      start();
    };

    const handleThemeChange = () => {
      readTones();
      start();
    };

    readTones();
    resize();

    const themeObserver = new MutationObserver(handleThemeChange);
    themeObserver.observe(document.documentElement, { attributeFilter: ["class"], attributes: true });
    const domObserver = new MutationObserver(() => {
      if (rings.some((ring) => ring.released === null && !ring.element.isConnected)) {
        start();
      }
    });
    domObserver.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    document.documentElement.addEventListener("pointerleave", handleLeave);

    // Focus that landed before this effect ran (autofocus, a restored page).
    if (
      document.activeElement &&
      document.activeElement !== document.body &&
      allowsInkRing(document.activeElement) &&
      document.activeElement.matches(":focus-visible")
    ) {
      engage(document.activeElement, "focus");
    }
    finePointer.addEventListener("change", handlePreferenceChange);
    reducedMotion.addEventListener("change", handlePreferenceChange);

    return () => {
      themeObserver.disconnect();
      domObserver.disconnect();
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, { capture: true });
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
      // Without the canvas the native outline must come back.
      rings.forEach((ring) => ring.element.removeAttribute(FOCUS_ATTRIBUTE));
      finePointer.removeEventListener("change", handlePreferenceChange);
      reducedMotion.removeEventListener("change", handlePreferenceChange);

      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  // The pen's ink at z -1: over the page background (the body's, which paints
  // the root) and under every box and line of text. The rings above all.
  return (
    <>
      <canvas aria-hidden="true" className="pointer-events-none fixed inset-0 -z-1 h-full w-full" ref={canvasRef} />
      <canvas aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] h-full w-full" ref={ringCanvasRef} />
    </>
  );
}
