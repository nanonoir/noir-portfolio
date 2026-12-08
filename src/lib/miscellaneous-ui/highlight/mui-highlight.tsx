"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import type { HighlightInkShape } from "./mui-highlight-geometry";
import { highlightPhase, highlightTimeline, observeHighlight, straightHighlightShapes } from "./mui-highlight-lines";
import type { HighlightLine, HighlightShapes, HighlightTreatment, HighlightTrigger, HighlightVariant } from "./mui-highlight-lines";
import { playHighlightCoverage } from "./mui-highlight-reveal";

export interface HighlightProps extends ComponentProps<"mark"> {
  /** `<mark>` carries emphasis semantics; use `span` for decoration. */
  as?: "mark" | "span";
  variant?: HighlightVariant;
  /** `inView` reveals once on entering the viewport; `hover` on hover or focus of the nearest interactive container. */
  trigger?: HighlightTrigger;
  /** `expressive` (default) is the original reveal; `subtle` uncovers fixed ink. Same trigger, tokens and fallbacks. */
  treatment?: HighlightTreatment;
  /** Collection shape generators; straight shapes by default. */
  shapes?: HighlightShapes;
  /** Collection ink generators of the `subtle` treatment; without them `subtle` renders as `expressive`. */
  inkShapes?: Record<HighlightVariant, HighlightInkShape>;
  /** SVG definitions (gradients, patterns) the collection's paint CSS refers to. */
  defs?: ReactNode;
}

/**
 * Shared mechanism: measures the rendered lines of its text and draws one shape per line in an `aria-hidden` SVG
 * behind it. Collections wrap it with their shapes and paint CSS. `expressive` reveals with CSS transitions in
 * `highlight.css`; `subtle` keeps finished ink fixed and travels a clip region over it with native Web Animations.
 */
export function Highlight({ as: Tag = "mark", variant = "marker", trigger = "inView", treatment = "expressive", shapes = straightHighlightShapes, inkShapes, defs, className, children, ref, ...props }: HighlightProps) {
  const subtle = treatment === "subtle" && inkShapes !== undefined;
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const root = useRef<HTMLElement | null>(null);
  const overlay = useRef<SVGSVGElement | null>(null);
  const travelling = useRef(false);
  const [lines, setLines] = useState<HighlightLine[]>([]);
  const [started, setStarted] = useState(false);
  // Subtle only: the finished ink is in the DOM and the clip is gone.
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!root.current || !overlay.current) return;
    return observeHighlight(root.current, overlay.current, {
      variant,
      trigger,
      // New geometry under a running travel settles freshly aligned ink instead of replaying it.
      onLines: next => { if (travelling.current) setSettled(true); setLines(next); },
      onStart: () => setStarted(true),
    });
  }, [variant, trigger]);

  const hasLines = lines.length > 0;
  useEffect(() => {
    if (!subtle || !started || settled || !hasLines || !root.current || !overlay.current) return;
    travelling.current = true;
    const cancel = playHighlightCoverage(root.current, overlay.current, () => setSettled(true));
    // Cleanup runs after the settled state reached the DOM, so cancelling never exposes the start pose.
    return () => { travelling.current = false; cancel(); };
  }, [subtle, started, settled, hasLines]);

  const timeline = highlightTimeline(lines.map(line => line.width));
  const channels = (index: number) => ({ "--mui-highlight-line-start": timeline[index].start, "--mui-highlight-line-share": timeline[index].share }) as CSSProperties;
  return (
    <Tag
      {...props}
      ref={(node: HTMLElement | null) => {
        root.current = node;
        if (typeof ref === "function") return ref(node);
        else if (ref) ref.current = node;
      }}
      className={className ? `mui-highlight ${className}` : "mui-highlight"}
      data-slot="highlight"
      data-variant={variant}
      data-trigger={trigger}
      data-treatment={subtle ? "subtle" : undefined}
      data-state={highlightPhase(lines.length > 0, started)}
    >
      <svg ref={overlay} className="mui-highlight-overlay" aria-hidden="true" focusable="false">
        {defs ? <defs>{defs}</defs> : null}
        {subtle ? lines.map((line, index) => {
          const ink = inkShapes[variant](Math.max(line.width, 4), Math.max(line.height, 1), index);
          const clip = `mui-highlight-${id}-${index}`;
          // Grid coverage implies a pixel grid: the line origin sits on whole pixels.
          const [x, y] = ink.coverage.block ? [Math.round(line.x), Math.round(line.y)] : [line.x, line.y];
          return (
            <g key={index} transform={`translate(${x} ${y})`}>
              <g className="mui-highlight-ink-group">
                {settled ? null : (
                  <defs>
                    <clipPath id={clip} clipPathUnits="userSpaceOnUse">
                      <path
                        className="mui-highlight-coverage"
                        d={ink.coverage.d}
                        data-coverage=""
                        data-travel={ink.coverage.travel}
                        data-block={ink.coverage.block}
                        style={{ ...channels(index), transform: `translateX(${-ink.coverage.travel}px)` }}
                      />
                    </clipPath>
                  </defs>
                )}
                <g clipPath={settled ? undefined : `url(#${clip})`}>
                  <path className="mui-highlight-ink" d={ink.d} />
                </g>
              </g>
            </g>
          );
        }) : lines.map((line, index) => {
          const shape = shapes[variant](line.width, line.height, index);
          const path = typeof shape === "string" ? { d: shape } : shape;
          const reveal = path.reveal ?? (variant === "marker" ? "clip" : "draw");
          return (
            <g key={index} transform={`translate(${line.x} ${line.y})`}>
              <path
                className="mui-highlight-shape"
                data-reveal={reveal}
                d={path.d}
                pathLength={reveal === "draw" ? 1 : undefined}
                style={{ ...path.style, "--mui-highlight-line-start": timeline[index].start, "--mui-highlight-line-share": timeline[index].share, "--mui-highlight-line-index": index } as CSSProperties}
              />
            </g>
          );
        })}
      </svg>
      {children}
    </Tag>
  );
}
