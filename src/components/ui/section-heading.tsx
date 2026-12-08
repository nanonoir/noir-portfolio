import type { ReactNode } from "react";

type SectionHeadingProps = {
  label?: string;
  title: string;
  /** Fragment of `title` set in italic and in the second tone. */
  titleItalic?: string;
  description?: ReactNode;
  className?: string;
};

// Editorial scale: one step below the hero headline, same tight leading and tracking.
const headingClassName =
  "mui-raw-heading text-[clamp(2.375rem,4.6vw,4.25rem)] leading-[0.98] tracking-[-0.04em] text-balance text-foreground";

/** Section title in two tones: ink for the sentence, muted italic for its signature fragment. */
export function SectionTitle({ title, titleItalic }: { title: string; titleItalic?: string }) {
  const start = titleItalic ? title.indexOf(titleItalic) : -1;

  if (!titleItalic || start === -1) {
    return <h2 className={headingClassName}>{title}</h2>;
  }

  return (
    <h2 className={headingClassName}>
      {title.slice(0, start)}
      <em className="font-normal italic text-muted-foreground">{titleItalic}</em>
      {title.slice(start + titleItalic.length)}
    </h2>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mono mb-6 text-xs leading-[1.4] uppercase tracking-[0.2em] text-muted-foreground">{children}</p>;
}

export function SectionHeading({ className, description, label, title, titleItalic }: SectionHeadingProps) {
  return (
    <header
      className={["section-heading-rhythm grid lg:grid-cols-[1.1fr_0.9fr] lg:items-end", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div>
        {label ? <SectionLabel>{label}</SectionLabel> : null}
        <SectionTitle title={title} titleItalic={titleItalic} />
      </div>
      {description ? <p className="max-w-[52ch] text-lg leading-8 text-muted-foreground">{description}</p> : null}
    </header>
  );
}
