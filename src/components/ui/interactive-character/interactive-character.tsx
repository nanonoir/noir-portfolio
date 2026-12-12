"use client";

import { type ComponentType, type MouseEvent, useEffect, useRef, useState } from "react";

import { useCharacterMotion } from "./use-character-motion";

type ArtComponent = typeof import("./character-art").CharacterArt;

// Start loading the geometry a little before the box scrolls into view.
const LOAD_MARGIN = "600px";

type InteractiveCharacterProps = {
  /** Accessible name of the illustration. */
  label: string;
  /** Accessible name of the keyboard control that triggers the reaction. */
  reactionLabel: string;
  className?: string;
};

/**
 * The owner's portrait. The box reserves the source aspect ratio so nothing
 * shifts, and the heavy geometry is only imported once the box is near the
 * viewport.
 */
export function InteractiveCharacter({ label, reactionLabel, className }: InteractiveCharacterProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [Art, setArt] = useState<ComponentType<{ className?: string }> | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void import("./character-art").then((module) => {
          const CharacterArt: ArtComponent = module.CharacterArt;
          if (!cancelled) setArt(() => CharacterArt);
        });
      },
      { rootMargin: LOAD_MARGIN },
    );

    observer.observe(box);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  const react = useCharacterMotion(boxRef, Art !== null);

  // One handler for both inputs: the button's click (keyboard) and clicks on the
  // drawing (pointer) bubble here. Clicks on the desk, laptop or empty space do nothing.
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target === buttonRef.current || target.closest('[data-part="character"]')) react();
  };

  return (
    // The wrapper carries no role or tabindex on purpose: pointer clicks reach it from the
    // SVG, while keyboard users get the button below (decision C3).
    <div className={["noir-character relative aspect-[1122/1170] w-full", className].filter(Boolean).join(" ")} onClick={handleClick} ref={boxRef}>
      <div aria-label={label} className="absolute inset-0" role="img">
        {Art ? <Art className="absolute inset-0 size-full" /> : null}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element -- static fallback shown only without JavaScript */}
          <img alt="" className="absolute inset-0 size-full" src="/noir-character.svg" />
        </noscript>
      </div>
      <button
        aria-label={reactionLabel}
        className="pointer-events-none absolute inset-0 size-full bg-transparent focus-visible:outline-none"
        ref={buttonRef}
        type="button"
      />
    </div>
  );
}