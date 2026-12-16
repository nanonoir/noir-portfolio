"use client";

import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { useTranslations } from "next-intl";
import { assets } from "@/data/content";
import { Container } from "@/components/layout/container";
import { Icon } from "@/components/ui";
import { Emphasis } from "@/components/ui/emphasis";
import { StaggeredText } from "@/components/ui/staggered-text";
import { Button } from "@/components/ui/raw/button";
import { Silhouette } from "@/components/ui/raw/silhouette";
import { InteractiveWarpGrid } from "@/components/ui/interactive-warp-grid/interactive-warp-grid";
import { scrollToHash } from "@/features/portfolio/navigation/portfolio-navigation";

/**
 * Entrance sequence, in milliseconds from first paint. It is plain CSS
 * (`.enter`, `.enter-char` in theme.css), so the hero is complete in the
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
  return { "--enter-delay": `${milliseconds}ms` } as CSSProperties;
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

function metricText(metric: string, metricPrefix: string) {
  return metric.replace(metricPrefix, "").trimStart();
}

/**
 * Headline whose letters rise in one after another. The accessible name is the
 * plain sentence; the split letters are presentation only.
 */
function StaggeredHeadline({ headline, highlightFragment }: { headline: string; highlightFragment: string }) {
  return (
    <h1
      aria-label={headline}
      className="mui-raw-heading mt-6 text-[clamp(2rem,3.7vw,3.5rem)] leading-[1.04] font-normal tracking-[-0.035em] text-balance"
      style={delay(SEQUENCE.headline)}
    >
      <StaggeredText highlight={highlightFragment} text={headline} />
    </h1>
  );
}

export function Hero() {
  const t = useTranslations("hero");
  const prefersReducedMotion = useReducedMotion();
  const headline = t("headline");
  const highlightFragment = t("highlightFragment");
  const description = t("description");
  const descriptionEmphasis = t.raw("descriptionEmphasis") as string[];
  const metric = t("metric");
  const metricPrefix = t("metricPrefix");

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
            className="enter mono text-[1.05rem] font-medium tracking-[0.16em] text-muted-foreground uppercase"
            style={delay(SEQUENCE.label)}
          >
            {t("label")}
          </p>

          {/* Keyed by the sentence so a language change replays the letters. */}
          <StaggeredHeadline headline={headline} highlightFragment={highlightFragment} key={headline} />

          <p
            className="enter mt-8 max-w-2xl text-[1.35rem] leading-9 text-muted-foreground sm:text-2xl sm:leading-10"
            style={delay(SEQUENCE.description)}
          >
            <Emphasis phrases={descriptionEmphasis} text={description} />
          </p>

          <div className="enter mt-9 flex flex-wrap gap-3" style={delay(SEQUENCE.actions)}>
            <Button
              nativeButton={false}
              render={<a href="#contact" onClick={(event) => handleNavigation(event, "#contact")} />}
              size="lg"
            >
              <span>{t("ctaContact")}</span>
              <Icon className="size-4 shrink-0" icon="card" />
            </Button>
            <Button
              nativeButton={false}
              render={<a href="#projects" onClick={(event) => handleNavigation(event, "#projects")} />}
              size="lg"
              variant="outline"
            >
              <span>{t("ctaProjects")}</span>
              <Icon className="size-4 shrink-0" icon="view" />
            </Button>
          </div>

          <p
            className="enter mono mt-8 flex min-h-8 items-center gap-2 text-[1.2rem] font-medium text-body-foreground"
            style={delay(SEQUENCE.metric)}
          >
            <span className="text-2xl font-semibold text-foreground underline decoration-foreground underline-offset-4">
              {metricPrefix}
            </span>
            <span>{metricText(metric, metricPrefix)}</span>
          </p>
        </div>

        <aside className="enter enter-portrait lg:col-span-4" style={delay(SEQUENCE.portrait)}>
          <div className="relative mx-auto w-full max-w-[280px] lg:mr-0 lg:max-w-[380px]">
            {/* RAW Silhouette: the portrait clipped to the irregular portrait shape, over its hard ink shadow. */}
            <Silhouette
              media={{
                src: assets.heroPortrait.src,
                srcSet: `${assets.heroPortrait.mobileSrc} 560w, ${assets.heroPortrait.src} 1122w`,
                sizes: "(min-width: 1024px) 380px, 280px",
                width: assets.heroPortrait.width,
                height: assets.heroPortrait.height,
                alt: t("portraitAlt"),
                objectPosition: "50% 20%",
                loading: "eager",
                decoding: "async",
                fetchPriority: "high",
              }}
              effects={{ intensity: "expressive", pulse: "hover", tilt: true }}
              mode="mask"
              offsetX={10}
              offsetY={12}
              shape="portrait"
            />
            <p className="mt-6 text-right text-[1.2rem] font-normal leading-[1.2] text-muted-foreground">
              {t("illustrationPhrase")}
            </p>
          </div>
        </aside>
      </Container>
    </section>
  );
}
