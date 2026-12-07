"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FocusEvent, RefObject } from "react";
import {
  advanceVisibility,
  createVisibilityState,
  normalizeVisibility,
  type ScrollVisibility,
  type ViewportPolicy,
} from "./mui-viewport-state";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(notify: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** Imperative preference only; CSS enforces the visual reduced-motion rules. Server and first render report `false`. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(reducedMotionQuery).matches, () => false);
}

export interface ScrollVisibilityOptions {
  visibility?: ScrollVisibility;
  /** Component default used when `visibility` is missing or unknown. */
  defaultVisibility?: ScrollVisibility;
  visibilityPinned?: boolean;
  rootRef: RefObject<HTMLElement | null>;
  expanded?: boolean;
  ownedPortalFocused?: boolean;
}

export interface ScrollVisibilityResult {
  visible: boolean;
  /** `false` until the committed baseline has had a style/paint boundary; drives `data-viewport-ready`. */
  transitionReady: boolean;
  /** Compose with consumer capture handlers; they never replace these. */
  rootFocusProps: {
    onFocusCapture: (event: FocusEvent<HTMLElement>) => void;
    onBlurCapture: (event: FocusEvent<HTMLElement>) => void;
  };
}

/**
 * One passive scroll listener, one resize listener and at most one pending frame per active instance.
 * Server output and the first client render derive from `y = 0`; the real offset is synchronized after mount
 * with transitions still disabled.
 */
export function useScrollVisibility({
  visibility,
  defaultVisibility,
  visibilityPinned = false,
  rootRef,
  expanded = false,
  ownedPortalFocused = false,
}: ScrollVisibilityOptions): ScrollVisibilityResult {
  const { mode, threshold, tolerance } = normalizeVisibility(visibility, defaultVisibility);
  const [intent, setIntent] = useState(() => createVisibilityState({ mode, threshold, tolerance }).intent);
  const [focusWithin, setFocusWithin] = useState(false);
  const [transitionReady, setTransitionReady] = useState(false);
  const blurTimer = useRef(0);

  // Baseline sync and observation. Re-running on a policy change is the reconfiguration reset.
  useLayoutEffect(() => {
    const policy: ViewportPolicy = { mode, threshold, tolerance };
    const doc = rootRef.current?.ownerDocument ?? document;
    const win = doc.defaultView ?? window;
    let state = createVisibilityState(policy);
    let published: boolean | null = null;
    let frame = 0;

    const sample = (reset: boolean) => {
      const maxY = doc.documentElement.scrollHeight - doc.documentElement.clientHeight;
      state = advanceVisibility(state, { y: win.scrollY, maxY, policy, reset });
      if (state.intent !== published) { published = state.intent; setIntent(state.intent); }
    };
    sample(true);
    if (mode === "always") return;

    // Events schedule a frame that reads the latest offset; they never queue captured offsets.
    const schedule = () => {
      if (frame) return;
      frame = win.requestAnimationFrame(() => { frame = 0; sample(false); });
    };
    win.addEventListener("scroll", schedule, { passive: true });
    win.addEventListener("resize", schedule);
    return () => {
      win.removeEventListener("scroll", schedule);
      win.removeEventListener("resize", schedule);
      if (frame) win.cancelAnimationFrame(frame);
    };
  }, [rootRef, mode, threshold, tolerance]);

  // Focus already present at hydration counts as protection.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (root?.contains(root.ownerDocument.activeElement)) setFocusWithin(true);
  }, [rootRef]);

  // Arm transitions only after the synchronized state has had a style/paint boundary.
  useEffect(() => {
    const win = rootRef.current?.ownerDocument.defaultView ?? window;
    let second = 0;
    const first = win.requestAnimationFrame(() => { second = win.requestAnimationFrame(() => setTransitionReady(true)); });
    return () => { win.cancelAnimationFrame(first); win.cancelAnimationFrame(second); };
  }, [rootRef]);

  useEffect(() => () => window.clearTimeout(blurTimer.current), []);

  const rootFocusProps = {
    onFocusCapture: () => {
      window.clearTimeout(blurTimer.current);
      setFocusWithin(true);
    },
    onBlurCapture: (event: FocusEvent<HTMLElement>) => {
      const root = event.currentTarget;
      const next = event.relatedTarget;
      if (next instanceof Node) { setFocusWithin(root.contains(next)); return; }
      // The new focus owner is unknown during blur: reconcile once it is.
      window.clearTimeout(blurTimer.current);
      blurTimer.current = window.setTimeout(() => setFocusWithin(root.contains(root.ownerDocument.activeElement)), 0);
    },
  };

  return { visible: intent || visibilityPinned || expanded || ownedPortalFocused || focusWithin, transitionReady, rootFocusProps };
}

export type NavbarBreakpoint = "sm" | "md" | "lg";
/** Exact CSS px of the documented breakpoints. The per-item Navbar CSS repeats these literals. */
export const navbarBreakpoints: Record<NavbarBreakpoint, number> = { sm: 640, md: 768, lg: 1024 };
/** Server and first client render: the width is not known, so no modal may activate. */
export type NavbarMediaState = "unresolved" | "mobile" | "desktop";

/** Unknown values fall back to the documented default. */
export function normalizeNavbarBreakpoint(input: unknown): NavbarBreakpoint {
  return typeof input === "string" && Object.hasOwn(navbarBreakpoints, input) ? (input as NavbarBreakpoint) : "md";
}

/** Matches at and above the breakpoint (the desktop surface); mobile is its exact complement. */
export function navbarDesktopQuery(breakpoint: NavbarBreakpoint) {
  return `(min-width: ${navbarBreakpoints[breakpoint]}px)`;
}

/** The modal exists only while a request to open meets a width known to be mobile. */
export function resolveNavbarOpen({ requested, media, enabled = true }: { requested: boolean; media: NavbarMediaState; enabled?: boolean }) {
  return enabled && requested && media === "mobile";
}

/** Whether a requested-open menu has to be closed because the width is known to be desktop. */
export function shouldForceDesktopClose({ requested, media, enabled = true }: { requested: boolean; media: NavbarMediaState; enabled?: boolean }) {
  return enabled && requested && media === "desktop";
}

function createNavbarMedia(breakpoint: NavbarBreakpoint) {
  const query = navbarDesktopQuery(breakpoint);
  return {
    subscribe(notify: () => void) {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    snapshot: (): NavbarMediaState => (window.matchMedia(query).matches ? "desktop" : "mobile"),
  };
}
const navbarMedia = { sm: createNavbarMedia("sm"), md: createNavbarMedia("md"), lg: createNavbarMedia("lg") };

const focusableSelector = [
  "a[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "summary",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
].join(",");

/** First enabled, rendered, tabbable descendant, in document order. */
export function firstEnabledFocusable(container: ParentNode | null | undefined): HTMLElement | null {
  if (!container) return null;
  const candidates = container.querySelectorAll<HTMLElement>(focusableSelector);
  for (let index = 0; index < candidates.length; index += 1) {
    const element = candidates[index];
    if (element.matches(":disabled, [aria-disabled='true'], [hidden], [inert], [inert] *") || element.tabIndex < 0) continue;
    if (element.getClientRects().length === 0) continue;
    return element;
  }
  return null;
}

/** The first desktop nav link, or the header itself, made programmatically focusable only while it holds focus. */
function desktopFocusTarget(root: HTMLElement | null): HTMLElement | null {
  if (!root) return null;
  const link = firstEnabledFocusable(root.querySelector('[data-slot="navbar-content"]'));
  if (link) return link;
  if (!root.hasAttribute("tabindex")) {
    root.setAttribute("tabindex", "-1");
    root.addEventListener("blur", () => { if (root.getAttribute("tabindex") === "-1") root.removeAttribute("tabindex"); }, { once: true });
  }
  return root;
}

export interface NavbarMobileStateOptions {
  breakpoint: NavbarBreakpoint;
  /** A trigger and a content were composed. Without them the menu never activates. */
  enabled: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  rootRef: RefObject<HTMLElement | null>;
}

/**
 * Open state of the Navbar's mobile menu. The CSS media query alone selects the visible surface; this hook only
 * gates the modal: `effectiveOpen = requested && resolved mobile`. Crossing to desktop requests a close, clears
 * uncontrolled state and deactivates the modal even if a controlled consumer refuses; focus then moves to the
 * first desktop nav link (or the header) instead of the hidden trigger.
 */
export function useNavbarMobileState({ breakpoint, enabled, open, defaultOpen = false, onOpenChange, rootRef }: NavbarMobileStateOptions) {
  const { subscribe, snapshot } = navbarMedia[breakpoint];
  const media = useSyncExternalStore(subscribe, snapshot, (): NavbarMediaState => "unresolved");
  const [local, setLocal] = useState(defaultOpen);
  const requested = open ?? local;
  const effectiveOpen = resolveNavbarOpen({ requested, media, enabled });
  const wasEffective = useRef(effectiveOpen);

  const requestOpen = (next: boolean) => {
    if (next === requested) return;
    onOpenChange?.(next);
    if (open === undefined) setLocal(next);
  };

  // Effect events always call the latest `onOpenChange`; the effect itself runs once per desktop episode.
  const closeForDesktop = useEffectEvent(() => requestOpen(false));
  const forceClose = shouldForceDesktopClose({ requested, media, enabled });
  useEffect(() => {
    // Reconciles the open request with an external system (the media query) and must notify `onOpenChange`.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (forceClose) closeForDesktop();
  }, [forceClose]);

  // Base UI restores focus once its trap is released, which can be after this commit: retry for a bounded time.
  useEffect(() => {
    const was = wasEffective.current;
    wasEffective.current = effectiveOpen;
    if (!was || effectiveOpen || media !== "desktop") return;
    const root = rootRef.current;
    const doc = root?.ownerDocument ?? document;
    const win = doc.defaultView ?? window;
    let frame = 0;
    let attempts = 0;
    const settle = () => {
      // Focus the user already moved within the bar (for example Tab to the next link) is never taken back.
      if (root?.contains(doc.activeElement) && doc.activeElement !== root.ownerDocument.body) return;
      const target = desktopFocusTarget(root);
      if (target && !target.contains(doc.activeElement)) target.focus({ preventScroll: true });
      if (target && target.contains(doc.activeElement)) return;
      if (++attempts < 30) frame = win.requestAnimationFrame(settle);
    };
    settle();
    return () => win.cancelAnimationFrame(frame);
  }, [effectiveOpen, media, rootRef]);

  return {
    media,
    mobile: media === "mobile",
    requestedOpen: requested,
    effectiveOpen,
    requestOpen,
    /** Base UI `finalFocus`: below the breakpoint the trigger gets focus back; at desktop widths the first desktop link does. */
    finalFocus: () => (window.matchMedia(navbarDesktopQuery(breakpoint)).matches ? (desktopFocusTarget(rootRef.current) ?? false) : true),
  };
}
