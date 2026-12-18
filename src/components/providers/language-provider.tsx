"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { DEFAULT_LOCALE, HTML_LANG, isLocale, type Locale } from "@/i18n/locales";
import { HOME_ROUTE, localizedPath } from "@/i18n/routes";
import { LANGUAGE_CHANGE_EVENT } from "@/lib/i18n";
import { SWITCH_QUERY_PARAM } from "@/lib/locale-routing";

type LanguageContextValue = {
  language: Locale;
  setLanguage: (language: Locale) => void;
  toggleLanguage: () => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

type LanguageTransitionPhase = "idle" | "covering" | "revealing";

const LANGUAGE_TRANSITION_DURATION_MS = 400;
const LANGUAGE_TRANSITION_WATCHDOG_MS = LANGUAGE_TRANSITION_DURATION_MS + 75;

function languageFromPathname(pathname: string | null): Locale | null {
  if (pathname === "/") {
    return "es";
  }

  const routeLanguage = pathname?.split("/")[1] ?? null;
  return isLocale(routeLanguage) ? routeLanguage : null;
}

async function persistLocalePreference(pathname: string, locale: Locale): Promise<void> {
  try {
    await fetch(`${pathname}?${SWITCH_QUERY_PARAM}=${locale}`, {
      method: "HEAD",
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    // Non-fatal: navigation proceeds even if the preference ping fails offline.
  }
}

export function LanguageProvider({
  children,
  initialLanguage = DEFAULT_LOCALE,
}: {
  children: React.ReactNode;
  initialLanguage?: Locale;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const routeLanguage = languageFromPathname(pathname);
  const [language, setLanguageState] = useState<Locale>(initialLanguage);
  const [transitionPhase, setTransitionPhase] = useState<LanguageTransitionPhase>("idle");
  const transitionPhaseRef = useRef<LanguageTransitionPhase>("idle");
  const pendingLanguageRef = useRef<Locale | null>(null);
  const pendingPathnameRef = useRef<string | null>(null);
  const pendingSearchRef = useRef("");
  const pendingPreferenceRef = useRef<Promise<void> | null>(null);
  const navigationStartedRef = useRef(false);
  const transitionFrameRef = useRef<number | null>(null);
  const transitionWatchdogRef = useRef<number | null>(null);

  const clearTransitionWatchdog = useCallback(() => {
    if (transitionWatchdogRef.current !== null) {
      window.clearTimeout(transitionWatchdogRef.current);
      transitionWatchdogRef.current = null;
    }
  }, []);

  const advanceTransition = useCallback(() => {
    if (transitionPhaseRef.current === "covering") {
      const nextLanguage = pendingLanguageRef.current;
      const nextPathname = pendingPathnameRef.current;
      if (!nextLanguage || !nextPathname || navigationStartedRef.current) {
        return;
      }

      clearTransitionWatchdog();
      navigationStartedRef.current = true;
      const destination = `${nextPathname}${pendingSearchRef.current}${window.location.hash}`;
      const preferencePromise = pendingPreferenceRef.current;
      pendingPreferenceRef.current = null;

      void (preferencePromise ?? Promise.resolve()).finally(() => {
        router.push(destination, { scroll: false });
      });
      return;
    }

    if (transitionPhaseRef.current === "revealing") {
      clearTransitionWatchdog();
      pendingLanguageRef.current = null;
      pendingPathnameRef.current = null;
      pendingSearchRef.current = "";
      pendingPreferenceRef.current = null;
      navigationStartedRef.current = false;
      transitionPhaseRef.current = "idle";
      setTransitionPhase("idle");
    }
  }, [clearTransitionWatchdog, router]);

  useEffect(() => {
    if (transitionPhase === "idle") {
      return;
    }

    transitionWatchdogRef.current = window.setTimeout(
      advanceTransition,
      LANGUAGE_TRANSITION_WATCHDOG_MS,
    );

    return clearTransitionWatchdog;
  }, [advanceTransition, clearTransitionWatchdog, transitionPhase]);

  useEffect(
    () => () => {
      clearTransitionWatchdog();
      if (transitionFrameRef.current !== null) {
        window.cancelAnimationFrame(transitionFrameRef.current);
      }
    },
    [clearTransitionWatchdog],
  );

  useEffect(() => {
    if (!routeLanguage) {
      return;
    }

    document.documentElement.lang = HTML_LANG[routeLanguage];

    if (pendingLanguageRef.current === routeLanguage && pendingPathnameRef.current === pathname) {
      setLanguageState(routeLanguage);
      window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        pendingLanguageRef.current = null;
        pendingPathnameRef.current = null;
        pendingSearchRef.current = "";
        pendingPreferenceRef.current = null;
        navigationStartedRef.current = false;
        transitionPhaseRef.current = "idle";
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Complete the route transition immediately when reduced motion is enabled.
        setTransitionPhase("idle");
        return;
      }

      transitionPhaseRef.current = "revealing";
      transitionFrameRef.current = window.requestAnimationFrame(() => {
        transitionFrameRef.current = null;
        setTransitionPhase("revealing");
      });
      return;
    }

    if (transitionPhaseRef.current === "idle") {
      setLanguageState(routeLanguage);
    }
  }, [pathname, routeLanguage]);

  const setLanguage = useCallback(
    (nextLanguage: Locale) => {
      if (nextLanguage === routeLanguage || transitionPhaseRef.current !== "idle" || !pathname) {
        return;
      }

      const targetPathname = localizedPath(HOME_ROUTE, nextLanguage);
      const search = window.location.search;
      const hash = window.location.hash;

      pendingLanguageRef.current = nextLanguage;
      pendingPathnameRef.current = targetPathname;
      pendingSearchRef.current = search;
      navigationStartedRef.current = false;
      pendingPreferenceRef.current = persistLocalePreference(targetPathname, nextLanguage);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const preferencePromise = pendingPreferenceRef.current;
        pendingPreferenceRef.current = null;
        void (preferencePromise ?? Promise.resolve()).finally(() => {
          router.push(`${targetPathname}${search}${hash}`, { scroll: false });
        });
        return;
      }

      transitionPhaseRef.current = "covering";
      setTransitionPhase("covering");
    },
    [pathname, routeLanguage, router],
  );

  function handleTransitionEnd(event: React.TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "clip-path") {
      return;
    }

    advanceTransition();
  }

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "es" ? "en" : "es");
  }, [language, setLanguage]);

  const value = useMemo(
    () => ({ language, setLanguage, toggleLanguage }),
    [language, setLanguage, toggleLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
      <div
        aria-hidden="true"
        className="language-transition-overlay"
        data-language-transition={transitionPhase}
        onTransitionEnd={handleTransitionEnd}
      />
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }

  return context;
}
