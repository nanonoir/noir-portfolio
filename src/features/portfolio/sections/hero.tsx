"use client";

import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { assets } from "@/data/content";
import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { HandwrittenIcon } from "@/components/ui";
import { Emphasis } from "@/components/ui/emphasis";
import { Button } from "@/components/ui/raw/button";
import { Silhouette } from "@/components/ui/raw/silhouette";
import { InteractiveWarpGrid } from "@/components/ui/interactive-warp-grid/interactive-warp-grid";
import { scrollToHash } from "@/features/portfolio/navigation/portfolio-navigation";

/**
 * Entrance sequence, in milliseconds from first paint. It is plain CSS
 * (`.hero-enter`, `.hero-char` in theme.css), so the hero is complete in the
 * server HTML and never waits for scroll or hydration to appear.
 */
const SEQUENCE = {
  label: 0,
  headline: 140,
  description: 620,
  actions: 760,
  metric: 880,
  portrait: 480,
} as const;

function delay(milliseconds: number) {
  return { "--hero-delay": `${milliseconds}ms` } as CSSProperties;
}

function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(media.matches);

    updatePreference();
    media.addEventListener("change", updatePreference);

    return () => media.removeEventListener("change", updatePreference);
  }, []);

  return prefersReducedMotion;
}

function splitHeadline(headline: string, italicFragment: string) {
  const italicStart = headline.indexOf(italicFragment);

  if (italicStart === -1) {
    return { prefix: headline, italic: "", suffix: "" };
  }

  return {
    prefix: headline.slice(0, italicStart),
    italic: italicFragment,
    suffix: headline.slice(italicStart + italicFragment.length),
  };
}

function metricText(metric: string, metricPrefix: string) {
  return metric.replace(metricPrefix, "").trimStart();
}

type HeadlineToken = { kind: "space"; text: string } | { kind: "word"; letters: string[]; start: number };

/** Words keep their letters together so a line never breaks inside one; `start` is the word's first letter index. */
function tokenize(text: string, start: number): { next: number; tokens: HeadlineToken[] } {
  let next = start;
  const tokens = text
    .split(/(\s+)/)
    .filter((part) => part.length > 0)
    .map((part): HeadlineToken => {
      if (/^\s+$/.test(part)) {
        return { kind: "space", text: part };
      }

      const letters = Array.from(part);
      const token: HeadlineToken = { kind: "word", letters, start: next };
      next += letters.length;
      return token;
    });

  return { next, tokens };
}

function HeadlineTokens({ tokens }: { tokens: HeadlineToken[] }) {
  return tokens.map((token, tokenIndex) =>
    token.kind === "space" ? (
      " "
    ) : (
      <span className="hero-word" key={tokenIndex}>
        {token.letters.map((letter, letterIndex) => (
          <span className="hero-char" key={letterIndex} style={{ "--i": token.start + letterIndex } as CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
    ),
  );
}

/**
 * Headline whose letters rise in one after another. The accessible name is the
 * plain sentence; the split letters are presentation only.
 */
function StaggeredHeadline({ headline, italicFragment }: { headline: string; italicFragment: string }) {
  const parts = splitHeadline(headline, italicFragment);
  const prefix = tokenize(parts.prefix, 0);
  const italic = tokenize(parts.italic, prefix.next);
  const suffix = tokenize(parts.suffix, italic.next);

  return (
    <h1
      aria-label={headline}
      className="mui-raw-heading mt-6 text-[clamp(2.75rem,5.8vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance"
      style={delay(SEQUENCE.headline)}
    >
      <span aria-hidden="true">
        <HeadlineTokens tokens={prefix.tokens} />
        {italic.tokens.length > 0 ? (
          <em className="font-normal italic text-muted-foreground">
            <HeadlineTokens tokens={italic.tokens} />
          </em>
        ) : null}
        <HeadlineTokens tokens={suffix.tokens} />
      </span>
    </h1>
  );
}

export function Hero() {
  const { dictionary } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const hero = dictionary.hero;

  function handleNavigation(event: MouseEvent<HTMLAnchorElement>, hash: string) {
    event.preventDefault();
    scrollToHash(hash);
  }

  return (
    <section className="relative overflow-hidden pt-44 pb-20 text-foreground lg:pt-60 lg:pb-28" id="top">
      <InteractiveWarpGrid
        spacing={56}
        radius={530}
        maxDisplacement={27}
        followSpeed={0.025}
        lineOpacity={0.12}
        reducedMotion={prefersReducedMotion}
      />
      <Container className="relative grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12" size="wide">
        <div className="lg:col-span-8">
          <p
            className="hero-enter mono text-[0.8125rem] tracking-[0.2em] text-muted-foreground uppercase"
            style={delay(SEQUENCE.label)}
          >
            {hero.label}
          </p>

          {/* Keyed by the sentence so a language change replays the letters. */}
          <StaggeredHeadline headline={hero.headline} italicFragment={hero.italicFragment} key={hero.headline} />

          <p
            className="hero-enter mt-8 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9"
            style={delay(SEQUENCE.description)}
          >
            <Emphasis phrases={hero.descriptionEmphasis} text={hero.description} />
          </p>

          <div className="hero-enter mt-9 flex flex-wrap gap-3" style={delay(SEQUENCE.actions)}>
            <Button
              nativeButton={false}
              render={<a href="#contact" onClick={(event) => handleNavigation(event, "#contact")} />}
              size="lg"
            >
              <span>{hero.ctaContact}</span>
              <HandwrittenIcon className="size-4 shrink-0" icon="card" />
            </Button>
            <Button
              nativeButton={false}
              render={<a href="#projects" onClick={(event) => handleNavigation(event, "#projects")} />}
              size="lg"
              variant="outline"
            >
              <span>{hero.ctaProjects}</span>
              <HandwrittenIcon className="size-4 shrink-0" icon="view" />
            </Button>
          </div>

          <p
            className="hero-enter mono mt-8 flex min-h-8 items-center gap-2 text-sm text-body-foreground"
            style={delay(SEQUENCE.metric)}
          >
            <span className="text-lg font-medium text-foreground underline decoration-foreground underline-offset-4">
              {hero.metricPrefix}
            </span>
            <span>{metricText(hero.metric, hero.metricPrefix)}</span>
          </p>
        </div>

        <aside className="hero-enter hero-enter-portrait lg:col-span-4" style={delay(SEQUENCE.portrait)}>
          <div className="relative mx-auto w-full max-w-[280px] lg:mr-0 lg:max-w-[380px]">
            {/* RAW Silhouette: the portrait clipped to the irregular portrait shape, over its hard ink shadow. */}
            <Silhouette
              media={{ ...assets.heroPortrait, alt: hero.portraitAlt, objectPosition: "50% 20%" }}
              mode="mask"
              offsetX={10}
              offsetY={12}
              shape="portrait"
            />
            <p className="mt-6 text-right text-sm font-normal italic leading-[1.1] text-muted-foreground">
              {hero.illustrationPhrase}
            </p>
          </div>
        </aside>
      </Container>
    </section>
  );
}
