"use client";

import Image from "next/image";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { projects, type Project, type ProjectMedia } from "@/data/content";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Cluster } from "@/components/layout/cluster";
import { Reveal } from "@/components/ui/reveal";
import { scrollPageTo } from "@/components/providers/smooth-scroll";
import { HandwrittenIcon, SectionHeading } from "@/components/ui";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/raw/accordion";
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
    <div className="project-capture-stage space-y-4">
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

function ProjectPanel({ active, project, resetKey }: { active: boolean; project: Project; resetKey: number }) {
  const { dictionary, language } = useLanguage();

  return (
    <div className="grid gap-8 border-t border-border py-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-8">
      <ProjectMediaCarousel active={active} key={`${project.id}-${resetKey}`} project={project} />
      <div className="space-y-6">
        <p className="max-w-xl text-base leading-7 text-body-foreground">{project.description[language]}</p>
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
    </div>
  );
}

export function ProjectsSection() {
  const { dictionary } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  // The first project is open from the start: nothing in the page waits for the scroll position to appear.
  const [openedProject, setOpenedProject] = useState<Project["id"] | null>("entrenar");
  const [mediaResetKey, setMediaResetKey] = useState(0);
  const hasEnteredView = useRef(false);
  const hasAutoOpened = useRef(true);
  const navigationIntentRef = useRef<string | null>(null);

  useEffect(() => {
    const handleNavigationIntent = (event: Event) => {
      const customEvent = event as CustomEvent<{ target?: string }>;
      navigationIntentRef.current = customEvent.detail?.target ?? null;
    };

    window.addEventListener("portfolio:navigation-intent", handleNavigationIntent);

    const section = sectionRef.current;

    if (!section) {
      window.removeEventListener("portfolio:navigation-intent", handleNavigationIntent);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasEnteredView.current) {
          hasEnteredView.current = true;
        }

        const navigationIntent = navigationIntentRef.current;
        const shouldAutoOpen = navigationIntent === null || navigationIntent === "home" || navigationIntent === "projects";

        if (entry.isIntersecting && hasEnteredView.current && !hasAutoOpened.current && shouldAutoOpen) {
          hasAutoOpened.current = true;
          setMediaResetKey((current) => current + 1);
          setOpenedProject("entrenar");
        }

        if (entry.isIntersecting && navigationIntent !== null) {
          navigationIntentRef.current = null;
        }
      },
      { threshold: 0.28 },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      window.removeEventListener("portfolio:navigation-intent", handleNavigationIntent);
    };
  }, []);

  // Wait for the grid transition before measuring; reduced motion needs no delay.
  function scrollProjectIntoView(projectId: Project["id"]) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const doScroll = () => {
      const articleEl = sectionRef.current?.querySelector<HTMLElement>(`[data-project-id="${projectId}"]`);
      if (!articleEl) return;
      scrollPageTo(articleEl);
    };

    if (prefersReducedMotion) {
      window.requestAnimationFrame(doScroll);
    } else {
      // The accordion panel height settles before the opened item is scrolled into view.
      setTimeout(doScroll, 520);
    }
  }

  function handleOpenChange(next: string[]) {
    const nextOpen = (next[0] as Project["id"] | undefined) ?? null;
    hasAutoOpened.current = true;
    setMediaResetKey((resetKey) => resetKey + 1);
    setOpenedProject(nextOpen);
    if (nextOpen !== null) {
      scrollProjectIntoView(nextOpen);
    }
  }

  return (
    <Section className="portfolio-contrast portfolio-projects scroll-mt-[var(--scroll-header-offset)] py-28 lg:py-40" id="projects" ref={sectionRef} spacing="none">
      <Container>
        <SectionHeading description={dictionary.projects.description} label={dictionary.projects.label} title={dictionary.projects.title} titleItalic={dictionary.projects.titleItalic} />
        <Reveal delay={420}>
        <Accordion keepMounted value={openedProject ? [openedProject] : []} onValueChange={handleOpenChange}>
          {projects.map((project, index) => {
            const active = openedProject === project.id;

            return (
              <AccordionItem
                data-project-id={project.id}
                key={project.id}
                style={{ scrollMarginTop: "var(--scroll-header-offset)" }}
                value={project.id}
              >
                <AccordionTrigger className="px-1 py-5 lg:py-6">
                  <span className="flex min-w-0 flex-1 items-center gap-4">
                    <span className="mono text-xs font-normal text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-semibold tracking-[-0.02em] text-foreground">{project.name}</span>
                      <span className="mono mt-1 block text-[11px] font-normal tracking-[0.08em] text-muted-foreground uppercase">{project.tag}</span>
                    </span>
                  </span>
                  <span className="project-disclosure grid size-9 shrink-0 place-items-center rounded-full border border-border">
                    <span className="text-2xl leading-none">+</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ProjectPanel active={active} project={project} resetKey={active ? mediaResetKey : 0} />
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
        </Reveal>
      </Container>
    </Section>
  );
}
