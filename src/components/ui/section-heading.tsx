import type { ReactNode } from "react";
import { Heading } from "@/components/ui/raw/heading";

type SectionHeadingProps = {
  label?: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
};

// Editorial scale: one step below the hero headline, same tight leading and tracking.
const headingClassName =
  "text-[clamp(2.375rem,4.6vw,4.25rem)] leading-[0.98] tracking-[-0.04em] text-balance text-foreground";

export function SectionHeading({
  className,
  description,
  label,
  title,
}: SectionHeadingProps) {
  return (
    <header
      className={[
        "section-heading-rhythm grid lg:grid-cols-[0.9fr_1fr] lg:items-end",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div>
        {label ? (
          <p className="mono mb-6 text-xs leading-[1.4] uppercase tracking-[0.2em] text-muted-foreground">
            {label}
          </p>
        ) : null}
        {typeof title === "string" ? (
          <Heading as="h2" className={headingClassName}>{title}</Heading>
        ) : (
          <h2 className={`mui-raw-heading ${headingClassName}`}>
            {title}
          </h2>
        )}
      </div>
      {description ? (
        <p className="max-w-[52ch] text-lg leading-8 text-muted-foreground">
          {description}
        </p>
      ) : null}
    </header>
  );
}
