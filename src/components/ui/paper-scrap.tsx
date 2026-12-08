import type { HTMLAttributes, ReactNode } from "react";

/** Torn silhouettes drawn in theme.css. Sheets are tall, strips are for one-line pieces. */
export type PaperShape =
  | "sheet-1"
  | "sheet-2"
  | "sheet-3"
  | "sheet-4"
  | "card"
  | "band"
  | "strip-1"
  | "strip-2"
  | "strip-3"
  | "strip-4";

type PaperScrapProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  as?: "div" | "li";
  children: ReactNode;
  shape: PaperShape;
  /** `paper` is the main surface of the theme; `contrast` is its opposite. */
  tone?: "contrast" | "paper";
};

/**
 * A torn piece of paper under its content. The paper (silhouette, grain and
 * hard shadow) is decoration; the content sits on top as ordinary text and
 * inherits the scrap's colour. Inside a `Reveal` it is laid down once, when
 * the block comes into view; the caller sets its angle with `--scrap-rotate`.
 */
export function PaperScrap({ as: Tag = "div", children, className, shape, tone = "paper", ...props }: PaperScrapProps) {
  return (
    <Tag
      {...props}
      className={["enter paper-scrap", className].filter(Boolean).join(" ")}
      data-shape={shape}
      data-tone={tone}
    >
      <span aria-hidden="true" className="paper-scrap-shadow">
        <span className="paper-scrap-sheet" />
      </span>
      {children}
    </Tag>
  );
}
