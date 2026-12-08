"use client";

import Image from "next/image";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { projects, type Project, type ProjectMedia } from "@/data/content";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Cluster } from "@/components/layout/cluster";
import { Reveal } from "@/components/ui/reveal";
import { HandwrittenIcon, SectionLabel, SectionTitle } from "@/components/ui";
import { Badge } from "@/components/ui/raw/badge";
import { Button } from "@/components/ui/raw/button";

function ProjectAction({ link }: { link: Project["links"][number] }) {
  const { dictionary } = useLanguage();
  const label = dictionary.projects[link.labelKey];
  const icon = link.kind === "github" ? "github" : "request";

  if (!link.href) {
    return (
      <Button aria-label={label} className="font-mono" disabled size="sm" type="button" variant="outline">
        {label}
        <HandwrittenIcon className="size-3.5" fallbackSrc={link.kind === "github" ? undefined : "request"} icon={icon} size={14} />
      </Button>
    );
  }

  return (
    <Button
      className="font-mono"
      nativeButton={false}
      render={<a href={link.href} rel="noreferrer" target="_blank" />}
      size="sm"
      variant="outline"
      onKeyDown={(event) => {
        if (event.key === " " && event.currentTarget.tagName === "A" && event.currentTarget.hasAttribute("href")) event.preventBaseUIHandler();
      }}
      onKeyUp={(event) => {
        if (event.key === " " && event.currentTarget.tagName === "A" && event.currentTarget.hasAttribute("href")) event.preventBaseUIHandler();
      }}
    >
      {label}
      <HandwrittenIcon className="size-3.5" fallbackSrc={link.kind === "github" ? undefined : "request"} icon={icon} size={14} />
    </Button>
  );
}

function VideoFrame({ media, onMediaError, paused }: { media: ProjectMedia; onMediaError: () => void; paused: boolean }) {
  const { language } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (paused) {
      video.pause();
      return;
    }

    // Delay source assignment until active to avoid buffering collapsed media.
    if (!video.src || video.src !== new URL(media.src, location.href).href) {
      video.src = media.src;
      video.load();
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      return;
    }

    video.muted = true;

    const playVideo = () => {
      if (!videoRef.current || paused) {
        return;
      }

      void videoRef.current.play().catch(() => {
        // Retry after metadata events because autoplay timing is browser-dependent.
      });
    };

    playVideo();
    video.addEventListener("canplay", playVideo);
    video.addEventListener("loadeddata", playVideo);

    return () => {
      video.removeEventListener("canplay", playVideo);
      video.removeEventListener("loadeddata", playVideo);
      video.pause();
    };
  }, [media.src, paused]);

  return (
    <video
      aria-label={media.alt[language]}
      autoPlay={false}
      className="size-full object-contain"
      loop
      muted
      onError={onMediaError}
      playsInline
      preload="none"
      ref={videoRef}
    />
  );
}

function mediaContainerClass(media: ProjectMedia | undefined): string {
  if (!media) return "aspect-video";

  switch (media.aspect) {
    case "mobile":
      return "aspect-[9/16] max-w-xs sm:max-w-sm";
    case "desktop-wide":
      return "aspect-[21/9]";
    case "desktop":
    default:
      return "aspect-[16/11]";
  }
}

function MediaFrame({ media, onMediaError, paused }: { media?: ProjectMedia; onMediaError: () => void; paused: boolean }) {
  const { dictionary, language } = useLanguage();

  if (!media) {
    return <p className="max-w-56 text-center text-sm leading-6 text-muted-foreground">{dictionary.projects.videoPlaceholder}</p>;
  }

  if (media.type === "video") {
    return <VideoFrame media={media} onMediaError={onMediaError} paused={paused} />;
  }

  return (
    <Image alt={media.alt[language]} className="object-contain" fill onError={onMediaError} sizes="(min-width: 1024px) 520px, 100vw" src={media.src} />
  );
}

function ProjectMediaCarousel({ active, project }: { active: boolean; project: Project }) {
  const { dictionary } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const pointerStartRef = useRef<{ id: number; x: number } | null>(null);
  const currentMedia = project.media[activeIndex];
  const hasMultipleMedia = project.media.length > 1;
  const isVideoMedia = currentMedia.type === "video";

  function goToMedia(nextIndex: number) {
    if (!project.media.length) return;
    setActiveIndex((nextIndex + project.media.length) % project.media.length);
    setMediaFailed(false);
    setPaused(false);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" || !hasMultipleMedia || pointerStartRef.current !== null) return;
    pointerStartRef.current = { id: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const pointerStart = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);

    const distance = event.clientX - pointerStart.x;
    if (Math.abs(distance) < 40) return;
    goToMedia(activeIndex + (distance < 0 ? 1 : -1));
  }

  function handlePointerCancel(event: PointerEvent<HTMLDivElement>) {
    if (pointerStartRef.current?.id === event.pointerId) {
      pointerStartRef.current = null;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  const containerClass = mediaContainerClass(mediaFailed ? undefined : currentMedia);

  return (
    <div className="space-y-4">
      <div
        className={`project-capture relative mx-auto flex w-full items-center justify-center overflow-hidden rounded-[20px] border border-border bg-surface ${containerClass}`}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        style={{ touchAction: hasMultipleMedia ? "pan-y" : undefined }}
      >
        {mediaFailed ? (
          <p className="max-w-56 text-center text-sm leading-6 text-muted-foreground">{dictionary.projects.videoPlaceholder}</p>
        ) : (
          <MediaFrame media={currentMedia} onMediaError={() => setMediaFailed(true)} paused={paused || !active} />
        )}

        {isVideoMedia ? (
          <Button
            aria-label={paused ? dictionary.projects.playLabel : dictionary.projects.pauseLabel}
            className="absolute right-4 bottom-4"
            size="icon"
            type="button"
            variant="secondary"
            onClick={() => setPaused((value) => !value)}
          >
            <HandwrittenIcon className="size-4" icon={paused ? "play" : "pause"} />
          </Button>
        ) : null}

        {hasMultipleMedia ? (
          <>
            <Button
              aria-label={dictionary.projects.previousMediaLabel}
              className="absolute top-1/2 left-4 -translate-y-1/2"
              size="icon"
              type="button"
              variant="secondary"
              onClick={() => goToMedia(activeIndex - 1)}
            >
              <HandwrittenIcon className="size-4 -scale-x-100" icon="rightArrow" />
            </Button>
            <Button
              aria-label={dictionary.projects.nextMediaLabel}
              className="absolute top-1/2 right-4 -translate-y-1/2"
              size="icon"
              type="button"
              variant="secondary"
              onClick={() => goToMedia(activeIndex + 1)}
            >
              <HandwrittenIcon className="size-4" icon="rightArrow" />
            </Button>
          </>
        ) : null}
      </div>

      {hasMultipleMedia ? <p aria-live="polite" className="mono whitespace-nowrap text-center text-[11px] tracking-[0.12em] text-muted-foreground uppercase">{dictionary.projects.mediaProgress.replace("{current}", String(activeIndex + 1)).replace("{total}", String(project.media.length))}</p> : null}
    </div>
  );
}

function ProjectCopy({ index, project }: { index: number; project: Project }) {
  const { dictionary, language } = useLanguage();

  return (
    <div aria-live="polite" className="project-swap project-swap-late space-y-6">
      <div>
        <p className="mono text-sm font-medium tracking-[0.12em] text-muted-foreground">
          <span className="text-foreground">{String(index + 1).padStart(2, "0")}</span> / {String(projects.length).padStart(2, "0")}
        </p>
        <h3 className="mt-4 text-3xl leading-[1.05] font-semibold tracking-[-0.03em] text-foreground lg:text-4xl">{project.name}</h3>
        <p className="mono mt-3 text-xs font-medium tracking-[0.1em] text-muted-foreground uppercase">{project.tag}</p>
      </div>
      <p className="max-w-xl text-lg leading-8 text-body-foreground">{project.description[language]}</p>
      {project.inDevelopment ? (
        <Badge className="font-mono uppercase" variant="outline">
          {dictionary.projects.inDevelopment}
        </Badge>
      ) : null}
      <Cluster gap="sm">
        {project.tech.map((tech) => (
          <Badge className="font-mono" key={`${project.id}-${tech}`} variant="outline">{tech}</Badge>
        ))}
      </Cluster>
      <Cluster gap="sm">
        {project.links.map((link) => (
          <ProjectAction key={`${project.id}-${link.kind}-${link.labelKey}`} link={link} />
        ))}
      </Cluster>
    </div>
  );
}

/** Small capture of the next project, at the foot of the copy column: it is the "next" control. */
function NextProject({ onSelect, project }: { onSelect: () => void; project: Project }) {
  const { dictionary } = useLanguage();
  // A still stands in for projects whose first media is a video.
  const preview = project.media.find((media) => media.type === "image");

  return (
    <button
      aria-label={`${dictionary.projects.nextProjectLabel}: ${project.name}`}
      className="project-next mt-auto self-end"
      type="button"
      onClick={onSelect}
    >
      <span className="grid gap-1 pb-1">
        <span className="mono text-[11px] font-medium tracking-[0.14em] uppercase">{dictionary.projects.nextProject}</span>
        <span className="text-base font-semibold tracking-[-0.01em] text-foreground">{project.name}</span>
      </span>
      <span className="project-next-thumb">
        {preview ? (
          <Image alt="" className="object-cover object-top" fill sizes="104px" src={preview.src} />
        ) : null}
      </span>
    </button>
  );
}

export function ProjectsSection() {
  const { dictionary } = useLanguage();
  const [index, setIndex] = useState(0);
  const project = projects[index];
  const nextIndex = (index + 1) % projects.length;

  function goTo(next: number) {
    setIndex((next + projects.length) % projects.length);
  }

  return (
    <Section className="portfolio-contrast portfolio-projects scroll-mt-[var(--scroll-header-offset)]" id="projects" spacing="none">
      <Container>
        {/* Same header as the community section: title, a rule to the edge of the column, the description under them. */}
        <Reveal as="header" className="mb-12 lg:mb-16" effect="group">
          <SectionLabel>{dictionary.projects.label}</SectionLabel>
          <div className="flex items-end gap-6">
            <SectionTitle title={dictionary.projects.title} />
            <span
              aria-hidden="true"
              className="enter mb-3 hidden h-px min-w-12 flex-1 bg-border sm:block"
              style={{ "--enter-delay": "420ms" } as CSSProperties}
            />
          </div>
          <p
            className="enter mt-6 max-w-[52ch] text-lg leading-8 text-muted-foreground"
            style={{ "--enter-delay": "480ms" } as CSSProperties}
          >
            {dictionary.projects.description}
          </p>
        </Reveal>

        <Reveal delay={200}>
          <div aria-label={dictionary.projects.showcaseLabel} aria-roledescription="carousel" role="group">
            {/* Capture on the left; number, title, copy and stack on the right, with the next project at its foot. */}
            <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
              {/* Keyed by the project: its media starts over and the swap animation replays. */}
              <div className="project-swap min-w-0" key={project.id}>
                <ProjectMediaCarousel active project={project} />
              </div>
              <div className="flex min-w-0 flex-col gap-10">
                <ProjectCopy index={index} key={project.id} project={project} />
                <NextProject project={projects[nextIndex]} onSelect={() => goTo(nextIndex)} />
              </div>
            </div>

            {/* One line per project, and the arrows that move between them. */}
            <div className="mt-12 flex items-end gap-4 sm:gap-6 lg:mt-16">
              <div aria-label={dictionary.projects.indexLabel} className="flex min-w-0 flex-1 gap-2 sm:gap-3" role="group">
                {projects.map((item, itemIndex) => (
                  <button
                    aria-current={itemIndex === index ? "true" : undefined}
                    className="project-index-item"
                    key={item.id}
                    type="button"
                    onClick={() => goTo(itemIndex)}
                  >
                    <span className="grid gap-1">
                      <span className="mono text-xs font-medium tracking-[0.12em]">{String(itemIndex + 1).padStart(2, "0")}</span>
                      <span className="truncate text-sm font-semibold tracking-[-0.01em]">{item.name}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex shrink-0 gap-2 pb-2">
                <Button aria-label={dictionary.projects.previousProjectLabel} size="icon" type="button" variant="outline" onClick={() => goTo(index - 1)}>
                  <HandwrittenIcon className="size-4 -scale-x-100" icon="rightArrow" />
                </Button>
                <Button aria-label={dictionary.projects.nextProjectLabel} size="icon" type="button" variant="outline" onClick={() => goTo(index + 1)}>
                  <HandwrittenIcon className="size-4" icon="rightArrow" />
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
