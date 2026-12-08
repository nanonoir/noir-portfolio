import type { CSSProperties, ReactNode } from "react";
import { Reveal } from "./reveal";
import { StaggeredText } from "./staggered-text";

type SectionHeadingProps = {
  label?: string;
  title: string;
  /** Fragment of `title` under the animated highlighter. Most titles are plain. */
  titleHighlight?: string;
  description?: ReactNode;
  className?: string;
};

// Editorial scale: one step below the hero headline, same tight leading and tracking.
const headingClassName =
  "mui-raw-heading text-[clamp(2.375rem,4.6vw,4.25rem)] leading-[0.98] tracking-[-0.04em] text-balance text-foreground";

// Entrance order inside a heading, in milliseconds after it comes into view.
const TITLE_DELAY = { "--enter-delay": "90ms" } as CSSProperties;
const DESCRIPTION_DELAY = { "--enter-delay": "380ms" } as CSSProperties;

/**
 * Section title. Its letters rise in like the hero headline's, and an optional
 * fragment takes the animated highlighter; the accessible name is the plain
 * sentence.
 */
export function SectionTitle({ title, titleHighlight }: { title: string; titleHighlight?: string }) {
  return (
    <h2 aria-label={title} className={headingClassName} style={TITLE_DELAY}>
      <StaggeredText highlight={titleHighlight} text={title} />
    </h2>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="enter mono mb-6 text-xs leading-[1.4] uppercase tracking-[0.2em] text-muted-foreground">{children}</p>
  );
}

export function SectionHeading({ className, description, label, title, titleHighlight }: SectionHeadingProps) {
  return (
    <Reveal
      as="header"
      className={["section-heading-rhythm grid lg:grid-cols-[1.1fr_0.9fr] lg:items-end", className]
        .filter(Boolean)
        .join(" ")}
      effect="group"
    >
      <div>
        {label ? <SectionLabel>{label}</SectionLabel> : null}
        <SectionTitle title={title} titleHighlight={titleHighlight} />
      </div>
      {description ? (
        <p className="enter max-w-[52ch] text-lg leading-8 text-muted-foreground" style={DESCRIPTION_DELAY}>
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
