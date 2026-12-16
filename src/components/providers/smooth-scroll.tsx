"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Smooth wheel scrolling (Lenis) for the portfolio page.
 *
 * It only eases the mouse wheel. Everything else stays native: keyboard
 * scrolling, touch, the scrollbar, find-in-page and focus scrolling move the
 * page themselves and Lenis follows. It is not created at all under
 * `prefers-reduced-motion`, and it stops while a dialog or sheet has the page
 * scroll locked, so the page never moves behind an overlay.
 */

let instance: Lenis | null = null;

function headerOffset() {
  return Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scroll-header-offset")) || 0;
}

/**
 * Scrolls the page to an element or a position, leaving room for the fixed
 * header. Uses Lenis when it is running and the native scroll otherwise.
 */
export function scrollPageTo(target: Element | number, { offset = true }: { offset?: boolean } = {}) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gap = offset ? headerOffset() : 0;

  // Resolved to a position here: given an element, Lenis would also subtract its
  // `scroll-margin-top` and the page `scroll-padding-top`, tripling the gap.
  const top = Math.max(
    0,
    typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY - gap,
  );

  if (instance && !instance.isStopped) {
    instance.scrollTo(top);
    return;
  }

  window.scrollTo({ behavior: reduced ? "auto" : "smooth", top });
}

function isPageScrollLocked() {
  return [document.documentElement, document.body].some((element) => {
    const overflow = getComputedStyle(element).overflowY;
    return overflow === "hidden" || overflow === "clip";
  });
}

export function SmoothScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lockObserver: MutationObserver | null = null;

    const stop = () => {
      lockObserver?.disconnect();
      lockObserver = null;
      instance?.destroy();
      instance = null;
    };

    const start = () => {
      if (instance || reducedMotion.matches) {
        return;
      }

      const lenis = new Lenis({
        // Scrollable areas inside the page (dialog bodies, select popups) scroll natively.
        allowNestedScroll: true,
        // In-page links keep working. Lenis already subtracts the target's
        // `scroll-margin-top` and the page `scroll-padding-top`, which both hold
        // the header offset, so one of them is added back.
        anchors: { offset: headerOffset() },
        autoRaf: true,
        lerp: 0.11,
      });

      instance = lenis;

      const syncLock = () => {
        if (isPageScrollLocked()) {
          lenis.stop();
        } else if (lenis.isStopped) {
          lenis.start();
        }
      };

      lockObserver = new MutationObserver(syncLock);
      [document.documentElement, document.body].forEach((element) =>
        lockObserver?.observe(element, { attributes: true }),
      );
      syncLock();
    };

    const handlePreference = () => (reducedMotion.matches ? stop() : start());

    start();
    reducedMotion.addEventListener("change", handlePreference);

    return () => {
      reducedMotion.removeEventListener("change", handlePreference);
      stop();
    };
  }, []);

  return null;
}
