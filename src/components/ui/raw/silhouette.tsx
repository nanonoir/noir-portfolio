"use client";

import { useId, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "cn";
import { interactionEffectStyle, type InteractionEffects, type EffectStyle } from "@/lib/miscellaneous-ui/interactions/effects";
import { resolveSilhouette, silhouetteNumber, silhouetteColor, type SilhouetteShape } from "@/lib/miscellaneous-ui/raw/shape/silhouette-geometry";

export interface SilhouetteMedia {
  src: string;
  alt: string;
  width: number;
  height: number;
  srcSet?: string;
  sizes?: string;
  loading?: ComponentProps<"img">["loading"];
  decoding?: ComponentProps<"img">["decoding"];
  fetchPriority?: ComponentProps<"img">["fetchPriority"];
  objectFit?: CSSProperties["objectFit"];
  objectPosition?: CSSProperties["objectPosition"];
}
interface SilhouetteOptions extends Omit<ComponentProps<"div">, "children"> {
  "data-interaction"?: InteractionEffects["intensity"];
  "data-style"?: "raw" | "default";
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  shadowColor?: string;
  shadowOpacity?: number;
  reveal?: "always" | "hover";
  effects?: InteractionEffects;
}
type ShadowMedia = SilhouetteOptions & { mode?: "shadow"; media: SilhouetteMedia; shape?: SilhouetteShape | "alpha"; children?: never };
type ShadowContent = SilhouetteOptions & { mode?: "shadow"; children: ReactNode; media?: never; shape?: SilhouetteShape };
type MaskMedia = SilhouetteOptions & { mode: "mask"; media: SilhouetteMedia; shape?: SilhouetteShape; children?: never };
export type SilhouetteProps = ShadowMedia | ShadowContent | MaskMedia;

/** Mask is media-only. Shadow children render once and remain stationary/unclipped.
 * Alpha requires a same-origin/CORS-loadable raster with no responsive source set;
 * responsive sources and natural-size fits (none/scale-down) fall back to named
 * geometry rather than mismatched alpha paint. Cover/contain/fill match alpha paint.
 * A real outer link/button owns any press action, focus and native hitbox.
 */
export function Silhouette({ mode = "shadow", media, children, shape = "landscape", offsetX, offsetY, scale, shadowColor, shadowOpacity, reveal = "always", effects, className, style, ...props }: SilhouetteProps) {
  const id = `mui-silhouette-${useId().replace(/:/g, "")}`;
  const geometry = resolveSilhouette(shape === "alpha" ? "landscape" : shape);
  // The type forbids interactive masking. Untyped callers still cannot mask children.
  const mask = mode === "mask" && !!media;
  const alpha = !mask && !!media && shape === "alpha" && !media.srcSet && (!media.objectFit || ["cover", "contain", "fill"].includes(media.objectFit));
  const width = silhouetteNumber(media?.width, 520, 1, 100000);
  const height = silhouetteNumber(media?.height, 260, 1, 100000);
  const color = silhouetteColor(shadowColor);
  const rootStyle: EffectStyle = {
    ...interactionEffectStyle(effects),
    "--mui-silhouette-x": `${silhouetteNumber(offsetX, 4, -64, 64)}px`,
    "--mui-silhouette-y": `${silhouetteNumber(offsetY, 6, -64, 64)}px`,
    "--mui-silhouette-scale": silhouetteNumber(scale, 1, 0.5, 1.5),
    "--mui-silhouette-opacity": silhouetteNumber(shadowOpacity, 1, 0, 1),
    ...(media ? { width, maxWidth: "100%", aspectRatio: `${width} / ${height}` } : {}),
    ...style,
  };
  const imageStyle: CSSProperties = { objectFit: media?.objectFit ?? "cover", objectPosition: media?.objectPosition ?? "50% 50%" };
  const paint = <div className="mui-silhouette-paint" style={{ color: "var(--foreground)", ...imageStyle }} aria-hidden="true">
    {alpha ? <span className="mui-silhouette-alpha" style={{ backgroundColor: color, maskImage: `url(${JSON.stringify(media.src)})`, maskSize: imageStyle.objectFit === "contain" ? "contain" : imageStyle.objectFit === "cover" ? "cover" : "100% 100%", maskPosition: imageStyle.objectPosition }} /> : <>
      <svg className="mui-silhouette-contour" data-custom={geometry.custom} viewBox={geometry.viewBox.join(" ")} preserveAspectRatio="none" focusable="false" style={{ fill: color }}><path d={geometry.path} /></svg>
      <span className="mui-silhouette-conventional" data-custom={geometry.custom} style={{ backgroundColor: color }} />
    </>}
  </div>;
  const decoration = <div className="mui-silhouette-decoration mui-interaction-pulse"><div className="mui-silhouette-decoration mui-interaction-tilt">{paint}</div></div>;
  const image = media ? <>
    {mask && <svg className="mui-silhouette-defs" aria-hidden="true" focusable="false"><defs><clipPath id={id} clipPathUnits="objectBoundingBox"><path d={geometry.normalizedPath} /></clipPath></defs></svg>}
    {/* Native semantic media is framework-independent and reserves intrinsic dimensions. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="mui-silhouette-image" data-mode={mask ? "mask" : "shadow"} data-custom={geometry.custom} src={media.src} alt={media.alt} width={width} height={height} srcSet={media.srcSet} sizes={media.sizes} loading={media.loading} decoding={media.decoding} fetchPriority={media.fetchPriority} style={{ ...imageStyle, ...(mask ? { "--mui-silhouette-clip": `url(#${id})` } : {}) } as CSSProperties} />
  </> : children;
  return <div {...props} className={cn("mui-silhouette", "mui-interaction-target", className)} style={rootStyle} data-interaction={effects?.intensity ?? props["data-interaction"]} data-media={media ? "true" : "false"} data-mode={mask ? "mask" : "shadow"} data-custom={geometry.custom ? "true" : "false"} data-alpha={alpha ? "true" : "false"} data-reveal={reveal} data-geometry={geometry.valid ? "valid" : "fallback"}>
    {media ? <div className="mui-silhouette-visual mui-interaction-shake"><div className="mui-silhouette-media-pulse mui-interaction-pulse"><div className="mui-silhouette-media-tilt mui-interaction-tilt">{paint}{image}</div></div></div> : <>{decoration}<div className="mui-silhouette-content">{image}</div></>}
  </div>;
}
