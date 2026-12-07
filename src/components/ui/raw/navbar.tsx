"use client";

import { createContext, use, useId, useImperativeHandle, useLayoutEffect, useReducer, useRef, useState } from "react";
import type { ComponentProps, CSSProperties, FocusEvent, MouseEvent, ReactElement, RefObject } from "react";
import type { Dialog } from "@base-ui/react/dialog";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { MenuIcon, XIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "./button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "./sheet";
import { firstEnabledFocusable, normalizeNavbarBreakpoint, useNavbarMobileState, useScrollVisibility } from "@/lib/miscellaneous-ui/viewport/mui-viewport-behavior";
import type { NavbarBreakpoint } from "@/lib/miscellaneous-ui/viewport/mui-viewport-behavior";
import type { ScrollVisibility } from "@/lib/miscellaneous-ui/viewport/mui-viewport-state";

export type { NavbarBreakpoint, ScrollVisibility };

const positions = ["static", "sticky", "fixed"] as const;
const layouts = ["full-width", "floating"] as const;
const alwaysVisible: ScrollVisibility = { mode: "always" };
const currentTokens = ["page", "step", "location", "date", "time", "true"];

type NavbarState = "open" | "closed";

type NavbarPositionProps =
  | { position?: "static"; layout?: "full-width"; visibility?: never }
  | { position: "sticky" | "fixed"; layout?: "full-width" | "floating"; visibility?: ScrollVisibility };

/** Controlled (`open`) or uncontrolled (`defaultOpen`) mobile menu; `open` wins if both are supplied untyped. */
type NavbarOpenProps =
  | { open?: boolean; defaultOpen?: never; onOpenChange?: (open: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void };

type NavbarProps = Omit<ComponentProps<"header">, "className" | "style"> & {
  className?: string;
  style?: CSSProperties;
  visibilityPinned?: boolean;
  /** Below this width (sm 640px, md 768px, lg 1024px) the mobile trigger replaces the desktop content. */
  mobileBreakpoint?: NavbarBreakpoint;
} & NavbarPositionProps &
  NavbarOpenProps;

type NavbarBrandProps = useRender.ComponentProps<"div">;
type NavbarActionsProps = ComponentProps<"div">;
type NavbarLinkProps = useRender.ComponentProps<"a"> & { active?: boolean };
type NavbarContentProps = Omit<ComponentProps<"nav">, "aria-label" | "aria-labelledby"> &
  ({ "aria-label": string; "aria-labelledby"?: string } | { "aria-labelledby": string; "aria-label"?: string });

type ButtonPartProps<P, S> = Omit<P, "className" | "style" | "render"> & {
  className?: string;
  style?: CSSProperties;
  render?: ReactElement | ((props: ComponentProps<"button">, state: S) => ReactElement);
};
type NavbarMobileTriggerProps = ButtonPartProps<Dialog.Trigger.Props, { disabled: boolean; open: boolean; state: NavbarState }>;
type NavbarMobileCloseProps = ButtonPartProps<Dialog.Close.Props, { disabled: boolean }>;
/** Collection SheetContent props, including the Raw-only `portalScope`, plus a required accessible name. */
type NavbarMobileContentProps = Omit<ComponentProps<typeof SheetContent>, "aria-label" | "aria-labelledby"> &
  ({ "aria-label": string; "aria-labelledby"?: string } | { "aria-labelledby": string; "aria-label"?: string });

interface NavbarContextValue {
  /** Exactly one trigger and one content registered. */
  mobile: boolean;
  /** A trigger or content registered without exactly one counterpart: the mobile parts render nothing. */
  malformed: boolean;
  registerPart: (action: PartAction) => void;
  breakpoint: NavbarBreakpoint;
  open: boolean;
  contentId: string;
  finalFocus: () => boolean | HTMLElement;
  requestOpen: (open: boolean) => void;
  registerContentId: (id: string | undefined) => void;
}

const NavbarContext = createContext<NavbarContextValue | null>(null);
/** Kept apart from the value context: refs must not be read while rendering. */
const NavbarRefsContext = createContext<{ content: RefObject<HTMLDivElement | null> } | null>(null);

interface PartCounts {
  triggers: number;
  contents: number;
}
type PartAction = { part: keyof PartCounts; delta: 1 | -1 };

/**
 * Parts register themselves instead of being found by element type: children created in a Server Component reach
 * the Navbar as client references, which never compare equal to the imported components.
 */
function countParts(counts: PartCounts, { part, delta }: PartAction): PartCounts {
  return { ...counts, [part]: counts[part] + delta };
}

function useNavbarContext() {
  const context = use(NavbarContext);
  if (!context) throw new Error("Navbar parts must be rendered inside <Navbar>");
  return context;
}

function Navbar({ ref, className, children, position, layout, visibility, visibilityPinned = false, mobileBreakpoint, open, defaultOpen, onOpenChange, onFocusCapture, onBlurCapture, ...props }: NavbarProps) {
  const rootRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLElement);

  const generatedContentId = useId();
  const [registeredContentId, registerContentId] = useState<string>();
  const [parts, registerPart] = useReducer(countParts, { triggers: 0, contents: 0 });
  const mobile = parts.triggers === 1 && parts.contents === 1;
  // Before the parts register nothing is wrong yet; a lone or duplicated part is.
  const malformed = parts.triggers > 1 || parts.contents > 1 || parts.triggers !== parts.contents;

  // Unknown values fall back to the defaults; static always wins over scroll visibility and the floating layout.
  const resolvedPosition = positions.find(value => value === position) ?? "static";
  const isStatic = resolvedPosition === "static";
  const resolvedLayout = isStatic ? "full-width" : (layouts.find(value => value === layout) ?? "full-width");
  const breakpoint = normalizeNavbarBreakpoint(mobileBreakpoint);

  const menu = useNavbarMobileState({ breakpoint, enabled: mobile, open, defaultOpen, onOpenChange, rootRef });
  const { visible, transitionReady, rootFocusProps } = useScrollVisibility({
    rootRef,
    visibility: isStatic ? alwaysVisible : visibility,
    defaultVisibility: alwaysVisible,
    visibilityPinned,
    ownedPortalFocused: menu.effectiveOpen,
  });

  const header = <header
    {...props}
    ref={rootRef}
    data-slot="navbar"
    data-position={resolvedPosition}
    data-layout={resolvedLayout}
    data-mobile-breakpoint={breakpoint}
    data-mobile-menu={mobile}
    data-state={menu.effectiveOpen ? "open" : "closed"}
    data-visible={visible}
    data-viewport-ready={transitionReady}
    inert={!visible}
    aria-hidden={visible ? undefined : true}
    className={cn("mui-viewport-root mui-viewport-navbar mui-raw-navbar", className)}
    onFocusCapture={(event: FocusEvent<HTMLElement>) => { onFocusCapture?.(event); rootFocusProps.onFocusCapture(event); }}
    onBlurCapture={(event: FocusEvent<HTMLElement>) => { onBlurCapture?.(event); rootFocusProps.onBlurCapture(event); }}
  >
    <Sheet open={menu.effectiveOpen} onOpenChange={next => menu.requestOpen(next)}>{children}</Sheet>
  </header>;

  return <NavbarRefsContext value={{ content: contentRef }}>
    <NavbarContext value={{
      mobile,
      malformed,
      registerPart,
      breakpoint,
      open: menu.effectiveOpen,
      contentId: registeredContentId ?? generatedContentId,
      finalFocus: menu.finalFocus,
      requestOpen: menu.requestOpen,
      registerContentId,
    }}>{header}</NavbarContext>
  </NavbarRefsContext>;
}

function NavbarBrand({ className, render, ...props }: NavbarBrandProps) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">({ className: cn("mui-raw-navbar-brand", className) }, props, { "data-slot": "navbar-brand" } as ComponentProps<"div">),
    render,
    state: { slot: "navbar-brand" },
  });
}

function NavbarContent({ className, ...props }: NavbarContentProps) {
  return <nav {...props} data-slot="navbar-content" className={cn("mui-raw-navbar-content", className)} />;
}

function NavbarLink({ className, render, active = false, onClick, "aria-current": ariaCurrent, ...props }: NavbarLinkProps) {
  const context = use(NavbarContext);
  // A consumer value is kept only when it is a real `aria-current` token; otherwise an active link is the current page.
  const consumerCurrent = ariaCurrent !== undefined && currentTokens.includes(String(ariaCurrent)) ? ariaCurrent : undefined;
  const current = consumerCurrent ?? (active ? "page" : undefined);
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn("mui-raw-navbar-link", className),
        onClick: (event: MouseEvent<HTMLAnchorElement>) => {
          onClick?.(event);
          // Closing never cancels navigation or modifier-click behavior.
          if (!event.defaultPrevented) context?.requestOpen(false);
        },
      },
      props,
      { "data-slot": "navbar-link", ...(current === undefined ? {} : { "aria-current": current }) } as ComponentProps<"a">,
    ),
    render,
    state: { slot: "navbar-link", active },
  });
}

function NavbarActions({ className, ...props }: NavbarActionsProps) {
  return <div {...props} data-slot="navbar-actions" className={cn("mui-raw-navbar-actions", className)} />;
}

function NavbarMobileTrigger({ ref, className, render, children, ...props }: NavbarMobileTriggerProps) {
  const context = useNavbarContext();
  const { registerPart } = context;
  useLayoutEffect(() => {
    registerPart({ part: "triggers", delta: 1 });
    return () => registerPart({ part: "triggers", delta: -1 });
  }, [registerPart]);
  if (context.malformed) return null;

  const state: NavbarState = context.open ? "open" : "closed";
  return <span className="mui-raw-navbar-mobile-only">
    <SheetTrigger
      aria-label={props["aria-labelledby"] ? undefined : "Open navigation"}
      {...props}
      ref={ref}
      data-slot="navbar-mobile-trigger"
      data-state={state}
      aria-controls={context.contentId}
      className={className}
      render={
        typeof render === "function"
          ? (renderProps, triggerState) => render(renderProps, { ...triggerState, state })
          : (render ?? <Button variant="ghost" size="icon" />)
      }
    >{children ?? <MenuIcon aria-hidden="true" />}</SheetTrigger>
  </span>;
}

function NavbarMobileContent({ ref, className, children, id, showCloseButton = true, ...props }: NavbarMobileContentProps) {
  const context = useNavbarContext();
  const { registerContentId, registerPart } = context;
  const { content } = use(NavbarRefsContext)!;
  useImperativeHandle(ref, () => content.current as HTMLDivElement);
  useLayoutEffect(() => {
    registerPart({ part: "contents", delta: 1 });
    return () => registerPart({ part: "contents", delta: -1 });
  }, [registerPart]);
  // A supplied id wins and keeps the trigger's `aria-controls` in sync.
  useLayoutEffect(() => {
    if (!id) return;
    registerContentId(id);
    return () => registerContentId(undefined);
  }, [id, registerContentId]);
  if (context.malformed) return null;

  return <SheetContent
    initialFocus={() => firstEnabledFocusable(content.current) ?? content.current ?? true}
    finalFocus={context.finalFocus}
    {...props}
    id={id ?? context.contentId}
    ref={content}
    data-slot="navbar-mobile-content"
    data-state={context.open ? "open" : "closed"}
    data-mobile-breakpoint={context.breakpoint}
    showCloseButton={false}
    className={cn("mui-raw-navbar-mobile", className)}
  >
    {children}
    {showCloseButton ? <NavbarMobileClose className="mui-raw-navbar-mobile-close" /> : null}
  </SheetContent>;
}

function NavbarMobileClose({ ref, className, render, children, "aria-label": ariaLabel, ...props }: NavbarMobileCloseProps) {
  return <SheetClose
    {...props}
    aria-label={ariaLabel ?? (props["aria-labelledby"] ? undefined : "Close navigation")}
    ref={ref}
    data-slot="navbar-mobile-close"
    className={className}
    render={render ?? <Button variant="ghost" size={children == null ? "icon" : "default"} />}
  >{children ?? <XIcon aria-hidden="true" />}</SheetClose>;
}

export { Navbar, NavbarBrand, NavbarContent, NavbarLink, NavbarActions, NavbarMobileTrigger, NavbarMobileContent, NavbarMobileClose };
export type { NavbarProps, NavbarBrandProps, NavbarContentProps, NavbarLinkProps, NavbarActionsProps, NavbarMobileTriggerProps, NavbarMobileContentProps, NavbarMobileCloseProps };
