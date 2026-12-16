"use client";

import Image, { getImageProps } from "next/image";
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { projects, type Project, type ProjectId, type ProjectMedia } from "@/data/content";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Cluster } from "@/components/layout/cluster";
import { Reveal } from "@/components/ui/reveal";
import { Icon, SectionLabel, SectionTitle } from "@/components/ui";
import { Button } from "@/components/ui/raw/button";

function ProjectAction({ link }: { link: Project["links"][number] }) {
  const { dictionary } = useLanguage();
  const label = dictionary.projects[link.labelKey];
  const icon = link.kind === "github" ? "github" : "external";

  if (!link.href) {
    return (
      <Button aria-label={label} className="font-mono" disabled size="sm" type="button" variant="outline">
        {label}
        <Icon className="size-3.5" icon={icon} size={14} />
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
      <Icon className="size-3.5" icon={icon} size={14} />
    </Button>
  );
}

function VideoFrame({ media, onMediaError, paused }: { media: ProjectMedia; onMediaError: () => void; paused: boolean }) {
  const { language } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px", threshold: 0.15 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (paused || !inView) {
      video.pause();
      return;
    }

    // Delay source assignment until active and in viewport to protect LCP and mobile bandwidth.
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
      if (!videoRef.current || paused || !inView) {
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
  }, [inView, media.src, paused]);

  return (
    <video
      aria-label={media.alt[language]}
      autoPlay={false}
      className="size-full object-cover"
      loop
      muted
      onError={onMediaError}
      playsInline
      poster={media.poster}
      preload="none"
      ref={videoRef}
    />
  );
}

function ResponsiveProjectImage({
  alt,
  media,
  onMediaError,
}: {
  alt: string;
  media: ProjectMedia;
  onMediaError: () => void;
}) {
  const sizes = "(min-width: 1024px) 60vw, 100vw";

  if (!media.mobileSrc) {
    return (
      <Image
        alt={alt}
        className="object-cover"
        fill
        onError={onMediaError}
        sizes={sizes}
        src={media.src}
      />
    );
  }

  const common = { alt, fill: true, sizes };
  const {
    props: { srcSet: mobileSrcSet },
  } = getImageProps({ ...common, src: media.mobileSrc });
  const {
    props: { srcSet: desktopSrcSet, ...desktopRest },
  } = getImageProps({ ...common, src: media.src });

  return (
    <picture className="contents">
      <source media="(max-width: 767px)" sizes="100vw" srcSet={mobileSrcSet} />
      <source media="(min-width: 768px)" sizes={sizes} srcSet={desktopSrcSet} />
      <img
        {...desktopRest}
        alt={alt}
        className="size-full object-cover"
        onError={onMediaError}
      />
    </picture>
  );
}

function MediaFrame({ media, onMediaError, paused }: { media?: ProjectMedia; onMediaError: () => void; paused: boolean }) {
  const { dictionary, language } = useLanguage();

  if (!media) {
    return <p className="max-w-56 text-center text-sm leading-6 text-muted-foreground">{dictionary.projects.videoPlaceholder}</p>;
  }

  if (media.type === "video") {
    return <VideoFrame media={media} onMediaError={onMediaError} paused={paused} />;
  }

  return <ResponsiveProjectImage alt={media.alt[language]} media={media} onMediaError={onMediaError} />;
}

function ProjectMediaCarousel({
  active,
  activeIndex,
  mediaFailed,
  onActiveIndexChange,
  onMediaFailedChange,
  onPausedChange,
  paused,
  project,
}: {
  active: boolean;
  activeIndex: number;
  mediaFailed: boolean;
  onActiveIndexChange: (index: number) => void;
  onMediaFailedChange: (failed: boolean) => void;
  onPausedChange: (paused: boolean | ((previous: boolean) => boolean)) => void;
  paused: boolean;
  project: Project;
}) {
  const { dictionary } = useLanguage();
  const pointerStartRef = useRef<{ id: number; x: number } | null>(null);
  const currentMedia = project.media[activeIndex] ?? project.media[0];
  const hasMultipleMedia = project.media.length > 1;
  const isVideoMedia = currentMedia.type === "video";

  function goToMedia(nextIndex: number) {
    if (!project.media.length) return;
    onActiveIndexChange((nextIndex + project.media.length) % project.media.length);
    onMediaFailedChange(false);
    onPausedChange(false);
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

  // The frame takes the media's own ratio; a failed media falls back to a plain 16:9 placeholder.
  const frameMedia = mediaFailed ? undefined : currentMedia;
  const aspectRatio = frameMedia ? `${frameMedia.width} / ${frameMedia.height}` : "16 / 9";
  const orientation = frameMedia && frameMedia.height > frameMedia.width ? "portrait" : "landscape";

  return (
    <div className="space-y-4">
      <div
        className="project-capture relative flex w-full items-center justify-center overflow-hidden rounded-[20px] border-2 border-foreground bg-surface"
        data-orientation={orientation}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        style={{ aspectRatio, touchAction: hasMultipleMedia ? "pan-y" : undefined }}
      >
        {mediaFailed ? (
          <p className="max-w-56 text-center text-sm leading-6 text-muted-foreground">{dictionary.projects.videoPlaceholder}</p>
        ) : (
          <MediaFrame media={currentMedia} onMediaError={() => onMediaFailedChange(true)} paused={paused || !active} />
        )}

        {isVideoMedia ? (
          <Button
            aria-label={paused ? dictionary.projects.playLabel : dictionary.projects.pauseLabel}
            className="absolute right-4 bottom-4"
            size="icon"
            type="button"
            variant="secondary"
            onClick={() => onPausedChange((value) => !value)}
          >
            <Icon className="size-4" icon={paused ? "play" : "pause"} />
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
              <Icon className="size-4 -scale-x-100" icon="rightArrow" />
            </Button>
            <Button
              aria-label={dictionary.projects.nextMediaLabel}
              className="absolute top-1/2 right-4 -translate-y-1/2"
              size="icon"
              type="button"
              variant="secondary"
              onClick={() => goToMedia(activeIndex + 1)}
            >
              <Icon className="size-4" icon="rightArrow" />
            </Button>
          </>
        ) : null}
      </div>

      {hasMultipleMedia ? <p aria-live={active ? "polite" : undefined} className="mono whitespace-nowrap text-center text-[11px] tracking-[0.12em] text-muted-foreground uppercase">{dictionary.projects.mediaProgress.replace("{current}", String(activeIndex + 1)).replace("{total}", String(project.media.length))}</p> : null}
    </div>
  );
}

function ProjectCopy({ active, index, project }: { active: boolean; index: number; project: Project }) {
  const { dictionary, language } = useLanguage();

  return (
    <div aria-live={active ? "polite" : undefined} className="project-swap project-swap-late space-y-6">
      <div>
        <p className="mono text-sm font-medium tracking-[0.12em] text-muted-foreground">
          <span className="text-foreground">{String(index + 1).padStart(2, "0")}</span> / {String(projects.length).padStart(2, "0")}
        </p>
        <h3 className="mt-4 text-3xl leading-[1.05] font-semibold tracking-[-0.03em] text-foreground lg:text-4xl">{project.name}</h3>
        <p className="mono mt-3 text-xs font-medium tracking-[0.1em] text-muted-foreground uppercase">{project.tag[language]}</p>
      </div>
      <p className="text-lg leading-8 text-body-foreground">{project.description[language]}</p>
      <dl className="grid gap-5 border-t border-border pt-6">
        <div>
          <dt className="mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">{dictionary.projects.stackLabel}</dt>
          <dd className="mono mt-2 text-base leading-7 text-foreground">{project.tech.join(" / ")}</dd>
        </div>
        {project.status ? (
          <div>
            <dt className="sr-only">{dictionary.projects.statusLabel}</dt>
            <dd className="mono flex items-center gap-2.5 text-sm font-medium tracking-[0.06em] text-foreground uppercase">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: "var(--accent)" }} />
              {dictionary.projects[project.status]}
            </dd>
          </div>
        ) : null}
      </dl>
      <Cluster gap="sm">
        {project.links.map((link) => (
          <ProjectAction key={`${project.id}-${link.kind}-${link.labelKey}`} link={link} />
        ))}
      </Cluster>
    </div>
  );
}

export function ProjectsSection() {
  const { dictionary } = useLanguage();
  const [index, setIndex] = useState(0);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const handleProjectSelect = (event: Event) => {
      const detail = (event as CustomEvent<{ id?: ProjectId }>).detail;
      if (!detail?.id) {
        return;
      }

      const targetIndex = projects.findIndex((item) => item.id === detail.id);
      if (targetIndex < 0) {
        return;
      }

      setIndex(targetIndex);
      setMediaIndex(0);
      setPaused(false);
      setMediaFailed(false);
    };

    window.addEventListener("portfolio:select-project", handleProjectSelect);
    return () => window.removeEventListener("portfolio:select-project", handleProjectSelect);
  }, []);

  function goTo(next: number) {
    const nextIndex = (next + projects.length) % projects.length;
    if (nextIndex === index) {
      return;
    }

    setIndex(nextIndex);
    setMediaIndex(0);
    setPaused(false);
    setMediaFailed(false);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, itemIndex: number) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (itemIndex + 1) % projects.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (itemIndex - 1 + projects.length) % projects.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = projects.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    goTo(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <Section className="portfolio-contrast portfolio-projects scroll-mt-[var(--scroll-header-offset)]" id="projects" spacing="none">
      {/* Wider than the page column, so the capture has room to be the main thing in the band. */}
      <Container className="max-w-[90rem]!" size="wide">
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
            {projects.map((item, itemIndex) => {
              const isActive = itemIndex === index;

              return (
                <div
                  aria-labelledby={`project-tab-${item.id}`}
                  hidden={!isActive}
                  id={`project-panel-${item.id}`}
                  key={item.id}
                  role="tabpanel"
                >
                  {/* Capture on the left; number, title, copy and stack on the right. */}
                  <div className="project-layout">
                    <div className="project-swap min-w-0">
                      <ProjectMediaCarousel
                        active={isActive}
                        activeIndex={isActive ? mediaIndex : 0}
                        mediaFailed={isActive ? mediaFailed : false}
                        onActiveIndexChange={setMediaIndex}
                        onMediaFailedChange={setMediaFailed}
                        onPausedChange={setPaused}
                        paused={isActive ? paused : false}
                        project={item}
                      />
                    </div>
                    <ProjectCopy active={isActive} index={itemIndex} project={item} />
                  </div>
                </div>
              );
            })}

            {/* One line per project, and the arrows that move between them. */}
            <div className="mt-12 flex items-end gap-4 sm:gap-6 lg:mt-16">
              <div aria-label={dictionary.projects.indexLabel} className="flex min-w-0 flex-1 gap-2 sm:gap-3" role="tablist">
                {projects.map((item, itemIndex) => {
                  const isActive = itemIndex === index;

                  return (
                    <button
                      aria-controls={`project-panel-${item.id}`}
                      aria-selected={isActive}
                      className="project-index-item"
                      id={`project-tab-${item.id}`}
                      key={item.id}
                      ref={(element) => {
                        tabRefs.current[itemIndex] = element;
                      }}
                      role="tab"
                      tabIndex={isActive ? 0 : -1}
                      type="button"
                      onClick={() => goTo(itemIndex)}
                      onKeyDown={(event) => handleTabKeyDown(event, itemIndex)}
                    >
                      <span className="grid gap-1">
                        <span className="mono text-xs font-medium tracking-[0.12em]">{String(itemIndex + 1).padStart(2, "0")}</span>
                        <span className="truncate text-sm font-semibold tracking-[-0.01em]">{item.name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex shrink-0 gap-2 pb-2">
                <Button aria-label={dictionary.projects.previousProjectLabel} size="icon" type="button" variant="outline" onClick={() => goTo(index - 1)}>
                  <Icon className="size-4 -scale-x-100" icon="rightArrow" />
                </Button>
                <Button aria-label={dictionary.projects.nextProjectLabel} size="icon" type="button" variant="outline" onClick={() => goTo(index + 1)}>
                  <Icon className="size-4" icon="rightArrow" />
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
