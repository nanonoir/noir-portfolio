"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, MouseEvent, MouseEventHandler, RefObject } from "react";
import { useReducedMotion } from "./mui-viewport-behavior";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
/** Upper bound for a pending activation; a scroll that has not reached the top by then is abandoned without focus. */
const completionTimeout = 3000;
const manualScrollKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Spacebar"]);

interface ActivationTask {
  /** Stops observation. Never focuses. */
  cancel: () => void;
  /** Reduced motion turned on mid-scroll: finish the owned scroll immediately, then apply the top check. */
  settle: () => void;
}

/**
 * Smallest scroll delta along one axis that brings `item` fully inside `port` (0 when it already is). An item at
 * least as large as the port aligns its start. Browsers leave a partially visible focused item where it is, so a
 * horizontal dock reveals it explicitly.
 */
export function revealDelta(item: { start: number; end: number }, port: { start: number; end: number }) {
  if (item.end - item.start >= port.end - port.start || item.start < port.start) return item.start - port.start;
  return item.end > port.end ? item.end - port.end : 0;
}

/** Projects a rectangle onto one scroll axis: `x` is the horizontal extent, `y` the vertical one. */
export function axisRange(box: { left: number; right: number; top: number; bottom: number }, axis: "x" | "y") {
  return axis === "x" ? { start: box.left, end: box.right } : { start: box.top, end: box.bottom };
}

/**
 * Scrolls a scrollable `root` (horizontal, or vertical when `data-orientation="vertical"`) so the focused descendant is
 * fully visible, keeping the root's padding as focus-ring clearance.
 */
export function revealFocusedItem(root: HTMLElement, target: EventTarget | null) {
  if (!(target instanceof HTMLElement) || target === root || !root.contains(target)) return;
  const vertical = root.dataset.orientation === "vertical";
  const bar = root.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  const style = getComputedStyle(root);
  const port = vertical
    ? {
        start: bar.top + root.clientTop + (Number.parseFloat(style.paddingTop) || 0),
        end: bar.top + root.clientTop + root.clientHeight - (Number.parseFloat(style.paddingBottom) || 0),
      }
    : {
        start: bar.left + root.clientLeft + (Number.parseFloat(style.paddingLeft) || 0),
        end: bar.left + root.clientLeft + root.clientWidth - (Number.parseFloat(style.paddingRight) || 0),
      };
  const delta = revealDelta(axisRange(box, vertical ? "y" : "x"), port);
  if (delta !== 0) root.scrollBy(vertical ? { top: delta, behavior: "instant" } : { left: delta, behavior: "instant" });
}

/**
 * Escape dismissal of vertical-dock labels (WCAG 1.4.13): flags the focused and the hovered item of `root` so their
 * label hides while the item stays focused or hovered. Returns whether any item was flagged.
 */
export function dismissDockLabels(root: HTMLElement) {
  const doc = root.ownerDocument;
  const items = new Set<HTMLElement>();
  const focused = doc.activeElement instanceof HTMLElement ? doc.activeElement.closest<HTMLElement>('[data-slot="navigation-dock-item"]') : null;
  if (focused && root.contains(focused)) items.add(focused);
  for (const hovered of root.querySelectorAll<HTMLElement>('[data-slot="navigation-dock-item"]:hover')) items.add(hovered);
  for (const element of items) element.setAttribute("data-label-dismissed", "");
  return items.size > 0;
}

/**
 * Escape dismisses revealed dock labels wherever focus is (a pointer-only reveal leaves focus elsewhere). It listens on
 * the document after React's own handlers, so a consumer `onKeyDown` that prevents default keeps the labels.
 */
export function useDockLabelEscape(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const doc = rootRef.current?.ownerDocument;
    if (!doc) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && rootRef.current) dismissDockLabels(rootRef.current);
    };
    doc.addEventListener("keydown", onKeyDown);
    return () => doc.removeEventListener("keydown", onKeyDown);
  }, [rootRef]);
}

/** Vertical centre of an item box: where its fixed-position flyout label is centred. */
export function dockLabelCenter(box: { top: number; bottom: number }) {
  return (box.top + box.bottom) / 2;
}

const revealedItemSelector = '[data-slot="navigation-dock-item"]:hover, [data-slot="navigation-dock-item"]:focus-visible';

/**
 * Pins the flyout label of each revealed (hovered or keyboard-focused) item of a vertical `root` to its item. The
 * label is `position: fixed`, so it does not follow the dock's internal scroll; its `top` comes from custom properties
 * written on the item from the item's current viewport box.
 */
export function anchorDockLabels(root: HTMLElement, extra?: EventTarget | null) {
  if (root.dataset.orientation !== "vertical") return;
  const items = new Set(root.querySelectorAll<HTMLElement>(revealedItemSelector));
  const origin = extra instanceof Element ? extra.closest<HTMLElement>('[data-slot="navigation-dock-item"]') : null;
  if (origin && root.contains(origin)) items.add(origin);
  for (const item of items) {
    item.style.setProperty("--mui-viewport-dock-label-top", `${dockLabelCenter(item.getBoundingClientRect())}px`);
    item.style.setProperty("--mui-viewport-dock-label-anchored", "1");
  }
}

/**
 * Keeps vertical-dock flyout labels aligned with their items while the dock scrolls internally or the viewport
 * resizes. Passive listeners on the root and window, rAF-coalesced updates, all removed on unmount.
 */
export function useDockLabelAnchor(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    const win = root?.ownerDocument.defaultView;
    if (!root || !win) return;
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = win.requestAnimationFrame(() => {
        frame = 0;
        anchorDockLabels(root);
      });
    };
    const reveal = (event: Event) => {
      anchorDockLabels(root, event.target);
      schedule();
    };
    root.addEventListener("pointerover", reveal, { passive: true });
    root.addEventListener("focusin", reveal, { passive: true });
    root.addEventListener("scroll", schedule, { passive: true });
    win.addEventListener("resize", schedule, { passive: true });
    return () => {
      win.cancelAnimationFrame(frame);
      root.removeEventListener("pointerover", reveal);
      root.removeEventListener("focusin", reveal);
      root.removeEventListener("scroll", schedule);
      win.removeEventListener("resize", schedule);
    };
  }, [rootRef]);
}

/**
 * Ends a label dismissal once the pointer has left the item or focus has left it. While the other reveal trigger still
 * holds (still hovered after a blur, still focused after a pointer leave) the dismissal stays.
 */
export function restoreDockLabels(root: HTMLElement, event: { target: EventTarget | null; relatedTarget: EventTarget | null }, kind: "pointer" | "focus") {
  const leaving = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-label-dismissed]') : null;
  if (!leaving || !root.contains(leaving)) return;
  if (event.relatedTarget instanceof Node && leaving.contains(event.relatedTarget)) return;
  if (kind === "pointer" ? leaving.matches(":focus-visible") : leaving.matches(":hover")) return;
  leaving.removeAttribute("data-label-dismissed");
}

export interface BackToTopOptions {
  topTarget?: RefObject<HTMLElement | null>;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

/**
 * Scroll-to-top activation with one cancellable task. The task samples the window only while an
 * activation is pending (rAF; no `scrollend` dependency) and focuses `topTarget` only after a fresh
 * sample reaches the top. A new activation, wheel/touch/manual scroll keys, upward-to-downward drift,
 * unmount or the bounded timeout cancel it, leaving no delayed focus callback.
 */
export function useBackToTop({ topTarget, disabled = false, onClick }: BackToTopOptions) {
  const reduced = useReducedMotion();
  const task = useRef<ActivationTask | null>(null);

  useEffect(() => () => task.current?.cancel(), []);

  // A preference change settles a pending owned scroll immediately, then applies the same top check.
  useEffect(() => {
    if (reduced) task.current?.settle();
  }, [reduced]);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (disabled || event.defaultPrevented) return;

    task.current?.cancel();
    const win = event.currentTarget.ownerDocument.defaultView ?? window;
    const prefersReduced = win.matchMedia(reducedMotionQuery).matches;
    // `instant` also overrides a consumer's `scroll-behavior: smooth`.
    win.scrollTo({ top: 0, behavior: prefersReduced ? "instant" : "smooth" });

    let frame = 0;
    let timeout = 0;
    let lastY = win.scrollY;
    const manualEvents = ["wheel", "touchstart", "touchmove"] as const;
    const onKey = (key: KeyboardEvent) => { if (manualScrollKeys.has(key.key)) cancel(); };
    const cancel = () => {
      win.cancelAnimationFrame(frame);
      win.clearTimeout(timeout);
      for (const name of manualEvents) win.removeEventListener(name, cancel);
      win.removeEventListener("keydown", onKey);
      if (task.current === current) task.current = null;
    };
    const check = () => {
      const y = win.scrollY;
      if (y <= 0) {
        cancel();
        focusTarget(topTarget?.current);
        return;
      }
      // Moving away from the top means something else owns the scroll now.
      if (y > lastY + 1) { cancel(); return; }
      lastY = y;
      frame = win.requestAnimationFrame(check);
    };
    const current: ActivationTask = {
      cancel,
      settle: () => {
        win.cancelAnimationFrame(frame);
        win.scrollTo({ top: 0, behavior: "instant" });
        check();
      },
    };
    task.current = current;
    for (const name of manualEvents) win.addEventListener(name, cancel, { passive: true });
    win.addEventListener("keydown", onKey);
    timeout = win.setTimeout(cancel, completionTimeout);
    check();
  };

  return { onClick: handleClick };
}

export type DisclosureReason = "trigger" | "escape" | "outside" | "action";

/** Open state of an expandable group: controlled `open` wins over local state; non-expandable groups are never open. */
export function resolveDisclosureOpen({ enabled, open, local }: { enabled: boolean; open: boolean | undefined; local: boolean }) {
  return enabled && (open ?? local);
}

/** Composed-path containment: anything whose path never crosses the root is outside, including shadow/portalled targets. */
export function isOutsideInteraction(path: readonly unknown[], root: unknown) {
  return root !== null && root !== undefined && !path.includes(root);
}

/**
 * Whether an accepted close returns focus to the trigger. A close without a recorded request reason (a
 * consumer-driven change) and a plain trigger toggle never restore; otherwise focus is restored only when it is
 * still inside the group or has fallen to the document, so a deliberate transfer elsewhere is respected.
 */
export function shouldRestoreFocus({ reason, focusInsideRoot, focusOnDocument }: { reason: DisclosureReason | null; focusInsideRoot: boolean; focusOnDocument: boolean }) {
  if (reason === null || reason === "trigger") return false;
  return focusInsideRoot || focusOnDocument;
}

export interface FloatingActionsDisclosureOptions {
  /** `false` (single mode) turns the whole adapter off: never open, no listeners. */
  enabled: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  rootRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
}

/**
 * Minimal disclosure state shared by both collections: controlled or local open state, outside/Escape dismissal
 * (document listeners only while open) and focus return. Not a menu, popover or focus trap.
 *
 * Dismissal records a reason and requests a close; focus is restored only on an actual open to closed change, so a
 * refused controlled close keeps focus and content. Focus inside the content leaves it before the content turns
 * inert: `contentInert` stays false until the content no longer holds focus.
 */
export function useFloatingActionsDisclosure({ enabled, open, defaultOpen = false, onOpenChange, rootRef, triggerRef, contentRef }: FloatingActionsDisclosureOptions) {
  const [local, setLocal] = useState(defaultOpen);
  const [contentFocused, setContentFocused] = useState(false);
  const effectiveOpen = resolveDisclosureOpen({ enabled, open, local });
  const reason = useRef<DisclosureReason | null>(null);
  const reasonTimer = useRef(0);
  const wasOpen = useRef(effectiveOpen);

  useEffect(() => () => window.clearTimeout(reasonTimer.current), []);

  const requestOpenChange = (next: boolean, why: DisclosureReason) => {
    if (!enabled || next === effectiveOpen) return;
    window.clearTimeout(reasonTimer.current);
    reason.current = next ? null : why;
    // Only an acceptance in the same flush counts as a consequence of this request.
    reasonTimer.current = window.setTimeout(() => { reason.current = null; }, 0);
    onOpenChange?.(next);
    if (open === undefined) setLocal(next);
  };

  // Effect events always call the latest `onOpenChange`, so the listeners bind once per open period.
  const dismissOutside = useEffectEvent((event: PointerEvent) => {
    if (!event.defaultPrevented && isOutsideInteraction(event.composedPath(), rootRef.current)) requestOpenChange(false, "outside");
  });
  const dismissEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape" && !event.defaultPrevented) requestOpenChange(false, "escape");
  });

  useEffect(() => {
    if (!enabled || !effectiveOpen) return;
    const doc = rootRef.current?.ownerDocument ?? document;
    const onPointerDown = (event: PointerEvent) => dismissOutside(event);
    const onKeyDown = (event: KeyboardEvent) => dismissEscape(event);
    doc.addEventListener("pointerdown", onPointerDown);
    doc.addEventListener("keydown", onKeyDown);
    return () => {
      doc.removeEventListener("pointerdown", onPointerDown);
      doc.removeEventListener("keydown", onKeyDown);
    };
  }, [enabled, effectiveOpen, rootRef]);

  useLayoutEffect(() => {
    const was = wasOpen.current;
    wasOpen.current = effectiveOpen;
    if (effectiveOpen || !was) return;

    const why = reason.current;
    reason.current = null;
    const root = rootRef.current;
    const content = contentRef.current;
    const doc = root?.ownerDocument ?? document;
    const win = doc.defaultView ?? window;
    const settled = () => doc.activeElement === null || doc.activeElement === doc.body;
    const focusTrigger = () => {
      const trigger = triggerRef.current;
      if (trigger?.isConnected && !(trigger as HTMLButtonElement).disabled) trigger.focus({ preventScroll: true });
    };

    const insideContent = !!content?.contains(doc.activeElement);
    if (insideContent || shouldRestoreFocus({ reason: why, focusInsideRoot: !!root?.contains(doc.activeElement), focusOnDocument: settled() })) focusTrigger();
    // The content is about to be inert: never leave focus inside it.
    if (content?.contains(doc.activeElement)) (doc.activeElement as HTMLElement).blur();

    if (why !== "outside") return;
    // The pointer's own default focus action runs after pointerdown: restore only if it left focus nowhere.
    const frame = win.requestAnimationFrame(() => {
      if (shouldRestoreFocus({ reason: why, focusInsideRoot: !!root?.contains(doc.activeElement), focusOnDocument: settled() })) focusTrigger();
    });
    return () => win.cancelAnimationFrame(frame);
  }, [effectiveOpen, rootRef, triggerRef, contentRef]);

  return {
    open: effectiveOpen,
    /** `false` while the closed content still holds focus; it turns inert as soon as focus leaves. */
    contentInert: !effectiveOpen && !contentFocused,
    toggle: () => requestOpenChange(!effectiveOpen, "trigger"),
    closeFromAction: () => requestOpenChange(false, "action"),
    contentFocusProps: {
      onFocusCapture: () => setContentFocused(true),
      onBlurCapture: (event: FocusEvent<HTMLElement>) => {
        const next = event.relatedTarget;
        setContentFocused(next instanceof Node && event.currentTarget.contains(next));
      },
    },
  };
}

/** Connected targets only. `tabindex=-1` is added when needed and removed again on blur, restoring the owned attribute. */
function focusTarget(target: HTMLElement | null | undefined) {
  if (!target || !target.isConnected) return;
  if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
    target.addEventListener("blur", () => {
      if (target.getAttribute("tabindex") === "-1") target.removeAttribute("tabindex");
    }, { once: true });
  }
  target.focus({ preventScroll: true });
}
