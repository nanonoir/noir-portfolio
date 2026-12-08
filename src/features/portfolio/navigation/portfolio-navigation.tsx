"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { assets } from "@/data/content";
import { useLanguage } from "@/components/providers/language-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { HandwrittenIcon, PdfModal } from "@/components/ui";
import type { DocumentConfig } from "@/components/ui/pdf-modal";
import { Button } from "@/components/ui/raw/button";
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarContent,
  NavbarLink,
  NavbarMobileClose,
  NavbarMobileContent,
  NavbarMobileTrigger,
} from "@/components/ui/raw/navbar";

const NAV_ITEMS = [
  { id: "about", key: "about", icon: "about" },
  { id: "projects", key: "projects", icon: "project" },
  { id: "community", key: "community", icon: "handshake" },
  { id: "stack", key: "stack", icon: "toolbox" },
  { id: "contact", key: "contact", icon: "card" },
] as const;

const HERO_THRESHOLD = 120;
const FLOATING_THRESHOLD = 350;
/** Past this the mobile bar stops being bare over the hero and takes its outline. */
const SCROLLED_THRESHOLD = 8;

export function scrollToHash(hash: string, delay = 0) {
  window.dispatchEvent(new CustomEvent("portfolio:navigation-intent", {
    detail: { target: hash.replace("#", "") },
  }));

  window.setTimeout(
    () => {
      const target = document.getElementById(hash.replace("#", ""));

      if (!target) {
        return;
      }

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const headerOffset = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scroll-header-offset")) || 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: prefersReducedMotion ? "auto" : "smooth" });
      window.history.pushState(null, "", hash);
    },
    delay,
  );
}

function SectionLinks({
  activeSection,
  onNavigate,
  showAllIcons,
}: {
  activeSection: string | null;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, hash: string) => void;
  showAllIcons: boolean;
}) {
  const { dictionary } = useLanguage();

  return NAV_ITEMS.map((item) => {
    const showIcon = showAllIcons;

    return (
      <NavbarLink
        active={activeSection === item.id}
        className="gap-2 font-semibold"
        href={`#${item.id}`}
        key={item.id}
        onClick={(event) => onNavigate(event, `#${item.id}`)}
      >
        {showIcon ? (
          <HandwrittenIcon className={showAllIcons ? "size-6 shrink-0" : "size-4 shrink-0"} icon={item.icon} size={showAllIcons ? 24 : 16} />
        ) : null}
        <span>{dictionary.navigation[item.key]}</span>
      </NavbarLink>
    );
  });
}

function ThemeToggle({ labelled = false }: { labelled?: boolean }) {
  const { dictionary } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const icon = theme === "dark" ? "sun" : "moon";
  const label = theme === "dark" ? dictionary.navigation.lightTheme : dictionary.navigation.darkTheme;

  return (
    <Button
      aria-label={labelled ? undefined : dictionary.navigation.themeToggleLabel}
      className={labelled ? "font-semibold" : undefined}
      onClick={toggleTheme}
      size={labelled ? "default" : "icon"}
      type="button"
      variant="ghost"
    >
      <HandwrittenIcon className={labelled ? "size-5" : "size-4"} icon={icon} size={labelled ? 20 : 16} />
      {labelled ? <span>{label}</span> : null}
    </Button>
  );
}

function LanguageToggle({ labelled = false }: { labelled?: boolean }) {
  const { dictionary, language, toggleLanguage } = useLanguage();
  const pathname = usePathname();
  const label = language === "es" ? dictionary.navigation.changeToEnglish : dictionary.navigation.changeToSpanish;

  return (
    <Button
      aria-label={labelled ? undefined : dictionary.navigation.languageToggleLabel}
      className={labelled ? "font-semibold" : undefined}
      data-language-route={pathname?.split("/")[1]}
      onClick={toggleLanguage}
      size={labelled ? "default" : "icon"}
      type="button"
      variant="ghost"
    >
      <HandwrittenIcon className={labelled ? "size-5" : "size-4"} icon="language" size={labelled ? 20 : 16} />
      {labelled ? <span>{label}</span> : null}
    </Button>
  );
}

function ResumeButton({ onOpen }: { onOpen: () => void }) {
  const { dictionary } = useLanguage();

  return (
    <Button className="font-semibold" onClick={onOpen} size="sm" type="button" variant="outline">
      <HandwrittenIcon className="size-4 shrink-0" icon="view" />
      <span>{dictionary.navigation.resume}</span>
    </Button>
  );
}

export function PortfolioNavigation() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const pendingHashRef = useRef<string | null>(null);
  const resumeAfterMenuRef = useRef(false);
  const { dictionary, language } = useLanguage();

  useEffect(() => {
    let animationFrame: number | null = null;

    const updateScrollState = () => {
      animationFrame = null;

      setScrolled(window.scrollY > SCROLLED_THRESHOLD);

      if (window.scrollY < HERO_THRESHOLD) {
        setActiveSection(null);
      }
    };

    const handleScroll = () => {
      if (animationFrame === null) {
        animationFrame = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map(({ id }) => document.getElementById(id)).filter((section): section is HTMLElement => Boolean(section));
    const observer = new IntersectionObserver(
      (entries) => {
        // The mobile sheet's scroll lock moves the document. Ignore that shift
        // so the open menu keeps the section that was current before it opened.
        if (menuOpen || window.scrollY < HERO_THRESHOLD) {
          return;
        }

        const activeEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];

        if (activeEntry) {
          setActiveSection(activeEntry.target.id);
        }
      },
      // 0 covers a tall section: the spy band is only 15% of the viewport, so a
      // stacked mobile section never reaches 10% of its own height.
      { rootMargin: "-20% 0px -65%", threshold: [0, 0.1, 0.35, 0.6] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      return;
    }

    const hash = pendingHashRef.current;
    const shouldOpenResume = resumeAfterMenuRef.current;

    if (!hash && !shouldOpenResume) {
      return;
    }

    pendingHashRef.current = null;
    resumeAfterMenuRef.current = false;

    const timer = window.setTimeout(() => {
      if (hash) {
        scrollToHash(hash);
      }

      if (shouldOpenResume) {
        setResumeOpen(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [menuOpen]);

  function onNavigate(event: MouseEvent<HTMLAnchorElement>, hash: string) {
    event.preventDefault();

    if (menuOpen) {
      pendingHashRef.current = hash;
      setMenuOpen(false);
      return;
    }

    scrollToHash(hash);
  }

  function openResume(fromMenu: boolean) {
    if (fromMenu && menuOpen) {
      resumeAfterMenuRef.current = true;
      setMenuOpen(false);
      return;
    }

    setResumeOpen(true);
  }

  return (
    <>
      {/*
        Top header. Below lg it is the sticky bar that owns the mobile menu; from lg up it sits in the page flow
        and the floating bar below takes over once the page scrolls.
      */}
      <Navbar
        className="portfolio-header-top"
        data-scrolled={scrolled}
        mobileBreakpoint="lg"
        onOpenChange={setMenuOpen}
        open={menuOpen}
        position="sticky"
      >
        <NavbarBrand
          className="max-lg:min-w-0 max-lg:flex-1 max-lg:truncate text-lg font-semibold tracking-tight lg:text-2xl"
          render={<a href="#top" onClick={(event) => onNavigate(event, "#top")} />}
        >
          {dictionary.meta.siteName}
        </NavbarBrand>

        <NavbarContent aria-label={dictionary.navigation.primaryNavigationLabel}>
          <SectionLinks activeSection={activeSection} onNavigate={onNavigate} showAllIcons={false} />
        </NavbarContent>

        <NavbarActions className="max-lg:shrink-0">
          <ThemeToggle />
          <LanguageToggle />
          {/* Below lg the résumé lives in the mobile menu, so the brand keeps its room. */}
          <span className="hidden lg:contents">
            <ResumeButton onOpen={() => openResume(false)} />
          </span>
        </NavbarActions>

        <NavbarMobileTrigger aria-label={dictionary.navigation.menuLabel}>
          <HandwrittenIcon className="size-5" icon="menu" size={20} />
        </NavbarMobileTrigger>

        <NavbarMobileContent aria-label={dictionary.navigation.drawerLabel} showCloseButton={false}>
          <NavbarMobileClose
            aria-label={dictionary.navigation.closeMenuLabel}
            className="mui-raw-navbar-mobile-close"
            render={<Button size="icon" type="button" variant="ghost" />}
          >
            <HandwrittenIcon className="size-5" icon="close" size={20} />
          </NavbarMobileClose>

          <nav aria-label={dictionary.navigation.mobileNavigationLabel}>
            <SectionLinks activeSection={activeSection} onNavigate={onNavigate} showAllIcons />
          </nav>

          <div className="flex flex-col items-center gap-2">
            <ResumeButton onOpen={() => openResume(true)} />
            <LanguageToggle labelled />
            <ThemeToggle labelled />
          </div>
        </NavbarMobileContent>
      </Navbar>

      <Navbar
        className="portfolio-header-floating"
        layout="floating"
        position="fixed"
        visibility={{ mode: "after-threshold", threshold: FLOATING_THRESHOLD }}
      >
        <NavbarBrand
          aria-label={dictionary.navigation.homeLabel}
          render={<a href="#top" onClick={(event) => onNavigate(event, "#top")} />}
        >
          <HandwrittenIcon className="size-4" icon="home" />
        </NavbarBrand>

        <NavbarContent aria-label={dictionary.navigation.stickyNavigationLabel}>
          <SectionLinks activeSection={activeSection} onNavigate={onNavigate} showAllIcons={false} />
        </NavbarContent>

        <NavbarActions>
          <span aria-hidden="true" className="h-5 w-px bg-border" />
          <ThemeToggle />
          <LanguageToggle />
          <ResumeButton onOpen={() => openResume(false)} />
        </NavbarActions>
      </Navbar>

      <PdfModal
        closeLabel={dictionary.modals.closeLabel}
        config={{
          title: dictionary.modals.resumeTitle,
          hideTitle: true,
          previewSrc: language === "es" ? assets.documentPreviews.resumeEs : assets.documentPreviews.resumeEn,
          downloadHref: assets.resume[language],
          downloadLabel: dictionary.modals.resumeDownloadLabel,
          openLabel: dictionary.modals.resumeOpenLabel,
        } satisfies DocumentConfig}
        isOpen={resumeOpen}
        onClose={() => setResumeOpen(false)}
      />
    </>
  );
}
