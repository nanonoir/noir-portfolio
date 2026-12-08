"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { HandwrittenIcon } from "@/components/ui";
import { Button } from "@/components/ui/raw/button";

/**
 * One 3:2 stage for every photo. Portrait originals are cropped to it, so each
 * slide carries the point of the picture that must stay in frame.
 */
const SLIDES = [
  { focus: "50% 45%", key: "devlightsPresentation", src: "/community/hackathon-presentation.jpg" },
  { focus: "50% 40%", key: "devlightsPrizes", src: "/community/devlights-team-prizes.jpg" },
  { focus: "50% 62%", key: "devlightsJury", src: "/community/devlights-team-jury.jpg" },
  { focus: "50% 55%", key: "neatechStage", src: "/community/neatech-stage.jpg" },
  { focus: "50% 42%", key: "neatechTeam", src: "/community/neatech-stage-portrait.jpg" },
  { focus: "50% 58%", key: "neatechTrophy", src: "/community/hackathon-trophy.jpg" },
] as const;

const SWIPE_DISTANCE = 48;

/**
 * Hackathon photos, one at a time. The bar over the picture fills while a
 * photo is shown and its end moves to the next one, so the bar is the timer:
 * pausing it (pointer over the stage, focus inside it, stage off screen)
 * pauses the carousel, and where the bar is not drawn (reduced motion) the
 * photos only change by hand.
 */
export function CommunityCarousel() {
  const { dictionary } = useLanguage();
  const community = dictionary.community;
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const paused = hovered || focused || !inView;

  useEffect(() => {
    const stage = stageRef.current;

    if (!stage) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), { threshold: 0.4 });

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  function goTo(next: number) {
    setIndex((next + SLIDES.length) % SLIDES.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    pointerStart.current = null;

    if (start === null || event.pointerType === "mouse") {
      return;
    }

    const distance = event.clientX - start;

    if (Math.abs(distance) >= SWIPE_DISTANCE) {
      goTo(distance < 0 ? index + 1 : index - 1);
    }
  }

  const current = SLIDES[index];

  return (
    <div
      aria-label={community.carouselLabel}
      aria-roledescription="carousel"
      className="community-carousel mx-auto w-full max-w-4xl"
      role="group"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onFocus={() => setFocused(true)}
      onKeyDown={handleKeyDown}
    >
      <div
        className="community-carousel-stage relative aspect-[3/2] overflow-hidden rounded-[20px] border-2 border-border bg-surface"
        data-paused={paused}
        ref={stageRef}
        style={{ touchAction: "pan-y" }}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        onPointerDown={(event) => {
          pointerStart.current = event.clientX;
        }}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onPointerUp={handlePointerUp}
      >
        {SLIDES.map((slide, slideIndex) => (
          <Image
            alt={slideIndex === index ? community.slides[slide.key].alt : ""}
            aria-hidden={slideIndex === index ? undefined : true}
            className="community-carousel-slide object-cover"
            data-active={slideIndex === index}
            fill
            key={slide.key}
            sizes="(min-width: 1024px) 56rem, 100vw"
            src={slide.src}
            style={{ objectPosition: slide.focus }}
          />
        ))}

        {/* Keyed by the photo, so each one starts its own bar; its end is what advances the carousel. */}
        <span aria-hidden="true" className="community-carousel-track">
          <span className="community-carousel-progress" key={index} onAnimationEnd={() => goTo(index + 1)} />
        </span>

        <p aria-live={paused ? "polite" : "off"} className="community-carousel-caption">
          {community.slides[current.key].caption}
        </p>

        <Button
          aria-label={community.previousLabel}
          className="absolute top-1/2 left-3 -translate-y-1/2 sm:left-4"
          size="icon"
          type="button"
          variant="secondary"
          onClick={() => goTo(index - 1)}
        >
          <HandwrittenIcon className="size-4 -scale-x-100" icon="rightArrow" />
        </Button>
        <Button
          aria-label={community.nextLabel}
          className="absolute top-1/2 right-3 -translate-y-1/2 sm:right-4"
          size="icon"
          type="button"
          variant="secondary"
          onClick={() => goTo(index + 1)}
        >
          <HandwrittenIcon className="size-4" icon="rightArrow" />
        </Button>
      </div>

      <div className="mt-6 flex justify-center gap-1">
        {SLIDES.map((slide, slideIndex) => (
          <button
            aria-current={slideIndex === index ? "true" : undefined}
            aria-label={community.goToLabel
              .replace("{current}", String(slideIndex + 1))
              .replace("{total}", String(SLIDES.length))}
            className="community-carousel-dot"
            key={slide.key}
            type="button"
            onClick={() => goTo(slideIndex)}
          />
        ))}
      </div>
    </div>
  );
}
