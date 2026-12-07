import type { ReactNode } from "react";
import { Heading } from "@/components/ui/raw/heading";

type SectionHeadingProps = {
  label?: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
};

const headingClassName = "text-4xl text-foreground lg:text-[3.25rem]";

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
          <p className="mono mb-5 text-[11px] leading-[1.4] uppercase tracking-[0.18em] text-muted-foreground">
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
        <p className="max-w-[65ch] text-base leading-7 text-body-foreground">
          {description}
        </p>
      ) : null}
    </header>
  );
}
