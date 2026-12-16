"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type RevealProps = {
  as?: "div" | "header";
  children: ReactNode;
  className?: string;
  /** Milliseconds after the block comes into view; inherited by the `.enter` elements inside it. */
  delay?: number;
  /** `rise` animates the block itself; `group` only times the `.enter` elements inside it. */
  effect?: "group" | "rise";
};

/**
 * Plays the entrance of a block once, when it first comes into view.
 *
 * The entrance is a timed CSS animation (`.enter*` in theme.css); scrolling
 * only decides when it starts. Content is visible by default: a block is held
 * back only after hydration and only if it is still below the viewport, so
 * without JavaScript, under `prefers-reduced-motion` or in print nothing is
 * ever hidden. Focus moving inside a held block shows it at once.
 */
export function Reveal({ as = "div", children, className, delay = 0, effect = "rise" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    // Already on screen or above it: its animation started at first paint, leave it.
    if (element.getBoundingClientRect().top < window.innerHeight) {
      return;
    }

    element.dataset.reveal = "pending";

    const show = (state: "in" | "instant") => {
      element.dataset.reveal = state;
      observer.disconnect();
      element.removeEventListener("focusin", showOnFocus);
    };

    const showOnFocus = () => show("instant");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show("in");
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );

    observer.observe(element);
    element.addEventListener("focusin", showOnFocus);

    return () => {
      observer.disconnect();
      element.removeEventListener("focusin", showOnFocus);
    };
  }, []);

  const Tag = as;

  return (
    <Tag
      className={[effect === "rise" ? "enter" : null, className].filter(Boolean).join(" ") || undefined}
      ref={ref}
      style={delay ? ({ "--enter-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
