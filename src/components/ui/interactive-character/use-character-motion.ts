"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";

import { CHARACTER_CONFIG, CHARACTER_VIEWBOX } from "./character-config";
import {
  BLINK_DURATION,
  blinkClosure,
  browSpringFor,
  browTarget,
  buildNeckPath,
  clamp,
  computeFrame,
  type Frame,
  type FrameInput,
  isNeutral,
  leanTarget,
  NEUTRAL_INPUT,
  nextBlinkDelay,
  normalisePointer,
  parseNeck,
  pupilTarget,
  REST_SPRING,
  stepSpring,
} from "./character-engine";

const { faceCenter, head, eyes, lean, breath, blink, brow, rectRefreshMs } = CHARACTER_CONFIG;

type Writer = (name: string, attribute: string, value: string) => void;

/** Drives the character's parts straight on the DOM: no React state, no render per frame. */
export function useCharacterMotion(rootRef: RefObject<HTMLElement | null>, ready: boolean) {
  const reactRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const root = rootRef.current;
    if (!ready || !root) return;

    const svg = root.querySelector("svg");
    const neckPath = root.querySelector<SVGPathElement>('[data-part="neck"] path');
    const restNeck = neckPath?.getAttribute("d");
    if (!svg || !neckPath || !restNeck) return;

    const elements = new Map<string, Element>();
    for (const element of root.querySelectorAll("[data-part]")) {
      elements.set(element.getAttribute("data-part") ?? "", element);
    }
    const neckTemplate = parseNeck(restNeck);

    // Last value written per part and attribute: unchanged values never touch the DOM.
    const written = new Map<string, string>();
    const write: Writer = (name, attribute, value) => {
      const key = `${name}.${attribute}`;
      if (written.get(key) === value) return;
      written.set(key, value);
      elements.get(name)?.setAttribute(attribute, value);
    };

    function writeFrame(frame: Frame) {
      write("torso", "transform", frame.torso);
      write("head", "transform", frame.head);
      for (const part of ["nose", "mouth", "mole"]) write(part, "transform", frame.features);
      for (const part of ["left-eyebrow", "right-eyebrow"]) write(part, "transform", frame.brows);
      write("left-pupil", "transform", frame.leftPupil);
      write("right-pupil", "transform", frame.rightPupil);
      write("left-eyelid", "transform", frame.leftEyelid);
      write("right-eyelid", "transform", frame.rightEyelid);
      for (const part of ["left-pupil", "right-pupil"]) write(part, "opacity", frame.pupilOpacity);
      for (const part of ["left-eyelid", "right-eyelid"]) write(part, "opacity", frame.eyelidOpacity);
      const neckD = isNeutral(frame.joint) ? restNeck! : buildNeckPath(neckTemplate, frame.joint);
      if (written.get("neck.d") !== neckD) {
        written.set("neck.d", neckD);
        neckPath!.setAttribute("d", neckD);
      }
    }

    // Cursor position, or null when it is not over the page.
    let pointer: { x: number; y: number } | null = null;
    let inView = false;
    let rect: DOMRect | null = null;
    let rectAt = -Infinity;
    let rectDirty = true;
    let frameId: number | null = null;
    let lastTime: number | null = null;
    let lookX = REST_SPRING;
    let lookY = REST_SPRING;
    let eyeX = REST_SPRING;
    let eyeY = REST_SPRING;
    let leanSpring = REST_SPRING;
    let breathClock = 0;
    let browSpring = REST_SPRING;
    // One timestamp, read by the loop: re-activating moves it, nothing stacks.
    let reactionUntil = 0;
    let reducedTimeout: ReturnType<typeof setTimeout> | undefined;
    // Blink timing runs on the frame clock, so pausing the loop pauses it too.
    let blinkStart: number | null = null;
    let nextBlinkAt: number | null = null;
    let followUpBlink = false;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedQuery.matches;

    function frame(time: number) {
      frameId = requestAnimationFrame(frame);
      const dt = lastTime === null ? 0 : (time - lastTime) / 1000;
      lastTime = time;

      if (!rect || rectDirty || time - rectAt > rectRefreshMs) {
        rect = svg!.getBoundingClientRect();
        rectAt = time;
        rectDirty = false;
      }

      let targetX = 0;
      let targetY = 0;
      let pupilX = 0;
      let pupilY = 0;
      if (pointer && rect.width > 0) {
        const faceX = rect.left + ((faceCenter.x - CHARACTER_VIEWBOX.x) * rect.width) / CHARACTER_VIEWBOX.width;
        const faceY = rect.top + ((faceCenter.y - CHARACTER_VIEWBOX.y) * rect.height) / CHARACTER_VIEWBOX.height;
        const vx = pointer.x - faceX;
        const vy = pointer.y - faceY;
        const look = normalisePointer(vx, vy, window.innerWidth, window.innerHeight);
        targetX = look.x;
        targetY = look.y;
        const pupil = pupilTarget(vx, vy);
        pupilX = pupil.x;
        pupilY = pupil.y;
      }

      lookX = stepSpring(lookX, targetX, head.spring, dt);
      lookY = stepSpring(lookY, targetY, head.spring, dt);
      eyeX = stepSpring(eyeX, pupilX, eyes.spring, dt);
      eyeY = stepSpring(eyeY, pupilY, eyes.spring, dt);
      leanSpring = stepSpring(leanSpring, leanTarget(targetX), lean.spring, dt);
      const browAim = browTarget(time, reactionUntil);
      browSpring = stepSpring(browSpring, browAim, browSpringFor(browAim), dt);
      breathClock += Math.min(dt, CHARACTER_CONFIG.maxStep) * 1000;

      if (nextBlinkAt === null) nextBlinkAt = time + nextBlinkDelay(Math.random());
      if (blinkStart === null && time >= nextBlinkAt) blinkStart = time;
      let closure = 0;
      if (blinkStart !== null) {
        const elapsed = time - blinkStart;
        if (elapsed >= BLINK_DURATION) {
          blinkStart = null;
          const again = !followUpBlink && Math.random() < blink.doubleChance;
          followUpBlink = again;
          nextBlinkAt = time + (again ? blink.doubleGapMs : nextBlinkDelay(Math.random()));
        } else {
          closure = blinkClosure(elapsed);
        }
      }

      const input: FrameInput = {
        ...NEUTRAL_INPUT,
        lookX: clamp(lookX.value, -1, 1),
        lookY: clamp(lookY.value, -1, 1),
        eyeX: eyeX.value,
        eyeY: eyeY.value,
        leanDegrees: leanSpring.value,
        breath: breath.amplitude * Math.sin((2 * Math.PI * breathClock) / breath.periodMs),
        blink: closure,
        brow: browSpring.value,
      };
      writeFrame(computeFrame(input));
    }

    function shouldRun() {
      return inView && !document.hidden && !reduced;
    }

    function sync() {
      const run = shouldRun();
      if (run && frameId === null) {
        // Fresh clock so springs do not jump over the time spent paused.
        lastTime = null;
        blinkStart = null;
        nextBlinkAt = null;
        rectDirty = true;
        frameId = requestAnimationFrame(frame);
      } else if (!run && frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    }

    function resetToNeutral() {
      lookX = lookY = eyeX = eyeY = leanSpring = browSpring = REST_SPRING;
      reactionUntil = 0;
      clearTimeout(reducedTimeout);
      breathClock = 0;
      writeFrame(computeFrame(NEUTRAL_INPUT));
    }

    function react() {
      if (!reduced) {
        reactionUntil = performance.now() + brow.holdMs;
        return;
      }
      // No motion: brows jump up, then drop back after a single timeout.
      writeFrame(computeFrame({ ...NEUTRAL_INPUT, brow: brow.rise }));
      clearTimeout(reducedTimeout);
      reducedTimeout = setTimeout(() => writeFrame(computeFrame(NEUTRAL_INPUT)), brow.reducedHoldMs);
    }
    reactRef.current = react;

    const markRectDirty = () => {
      rectDirty = true;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduced) return;
      pointer = { x: event.clientX, y: event.clientY };
    };
    const onPointerLeave = () => {
      pointer = null;
    };
    const onMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) pointer = null;
    };
    const onReducedChange = () => {
      reduced = reducedQuery.matches;
      if (reduced) {
        pointer = null;
        sync();
        resetToNeutral();
      } else {
        sync();
      }
    };

    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false;
      sync();
    });
    const resize = new ResizeObserver(markRectDirty);
    intersection.observe(root);
    resize.observe(root);

    const listenerOptions = { passive: true } as const;
    window.addEventListener("pointermove", onPointerMove, listenerOptions);
    window.addEventListener("scroll", markRectDirty, { passive: true, capture: true });
    window.addEventListener("resize", markRectDirty, listenerOptions);
    window.addEventListener("blur", onPointerLeave);
    document.documentElement.addEventListener("pointerleave", onPointerLeave, listenerOptions);
    document.addEventListener("mouseout", onMouseOut);
    document.addEventListener("visibilitychange", sync);
    reducedQuery.addEventListener("change", onReducedChange);

    return () => {
      reactRef.current = () => undefined;
      clearTimeout(reducedTimeout);
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      intersection.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", markRectDirty, true);
      window.removeEventListener("resize", markRectDirty);
      window.removeEventListener("blur", onPointerLeave);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("mouseout", onMouseOut);
      document.removeEventListener("visibilitychange", sync);
      reducedQuery.removeEventListener("change", onReducedChange);
    };
  }, [ready, rootRef]);

  return useCallback(() => reactRef.current(), []);
}
