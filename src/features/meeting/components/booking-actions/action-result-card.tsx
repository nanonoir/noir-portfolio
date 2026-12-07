import type { ReactNode } from "react";
import { Card } from "@/components/ui/raw/card";

export const ACTION_RESULT_VARIANTS = {
  ERROR: "error",
  INFO: "info",
  SUCCESS: "success",
  WARNING: "warning",
} as const;

export type ActionResultVariant = (typeof ACTION_RESULT_VARIANTS)[keyof typeof ACTION_RESULT_VARIANTS];

type ActionResultCardProps = {
  children?: ReactNode;
  message: string;
  title: string;
  variant: ActionResultVariant;
};

export function ActionResultCard({ children, message, title, variant }: ActionResultCardProps) {
  const isError = variant === ACTION_RESULT_VARIANTS.ERROR;

  return (
    <Card
      aria-live={isError ? "assertive" : "polite"}
      className="portfolio-status-card"
      data-status={variant}
      role={isError ? "alert" : "status"}
      size="sm"
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-base leading-7 md:text-sm md:leading-6">{message}</p>
      {children ? <div>{children}</div> : null}
    </Card>
  );
}
